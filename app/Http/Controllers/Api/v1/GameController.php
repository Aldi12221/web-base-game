<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\Score;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class GameController extends Controller
{
    // GET /api/v1/games
    public function index(Request $request)
    {
        $page = (int) $request->query('page', 0);
        $size = (int) $request->query('size', 10);
        $sortBy = $request->query('sortBy', 'title');
        $sortDir = $request->query('sortDir', 'asc');

        $query = Game::whereHas('versions');

        // Sorting logic
        if ($sortBy === 'title') {
            $query->orderBy('title', $sortDir);
        } elseif ($sortBy === 'popular') {
            // popular: Counts the total number of scores per game and sorts by this count
            $query->withCount('scores')->orderBy('scores_count', $sortDir);
        } elseif ($sortBy === 'uploaddate') {
            // uploaddate: Latest game version upload timestamp
            $query->join('game_versions', 'games.id', '=', 'game_versions.game_id')
                ->select('games.*')
                ->where('game_versions.version', function ($q) {
                    $q->selectRaw('max(version)')->from('game_versions')->whereColumn('game_id', 'games.id');
                })
                ->orderBy('game_versions.created_at', $sortDir);
        }

        $totalElements = $query->count();
        $games = $query->offset($page * $size)->limit($size)->get();

        $content = $games->map(function ($game) {
            $latestVersion = $game->latestVersion;
            return [
                'slug' => $game->slug,
                'title' => $game->title,
                'description' => $game->description,
                'thumbnail' => $latestVersion && $latestVersion->thumbnail_path ? asset($latestVersion->thumbnail_path) : null,
                'uploadTimestamp' => $latestVersion ? $latestVersion->created_at->toISOString() : null,
                'author' => $game->author->username,
                'scoreCount' => $game->scores->count(),
            ];
        });

        return response()->json([
            'page' => $page,
            'size' => $size,
            'totalElements' => $totalElements,
            'content' => $content
        ]);
    }

    // POST /api/v1/games
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|min:3|max:60',
            'description' => 'required|min:0|max:200',
        ]);

        if ($validator->fails()) {
            return $this->validationResponse($validator);
        }

        $slug = Str::slug($request->title);

        // Check if slug exists
        if (Game::where('slug', $slug)->exists()) {
            return response()->json([
                'status' => 'invalid',
                'slug' => 'Game title already exists'
            ], 400);
        }

        $game = Game::create([
            'title' => $request->title,
            'description' => $request->description,
            'slug' => $slug,
            'author_id' => $request->user()->id,
        ]);

        return response()->json([
            'status' => 'success',
            'slug' => $game->slug
        ], 201);
    }

    // GET /api/v1/games/:slug
    public function show($slug)
    {
        $game = Game::where('slug', $slug)->first();
        if (!$game) {
            return response()->json(['status' => 'not-found', 'message' => 'Not found'], 404);
        }

        $latestVersion = $game->latestVersion;

        return response()->json([
            'slug' => $game->slug,
            'title' => $game->title,
            'description' => $game->description,
            'thumbnail' => $latestVersion && $latestVersion->thumbnail_path ? asset($latestVersion->thumbnail_path) : null,
            'uploadTimestamp' => $latestVersion ? $latestVersion->created_at->toISOString() : null,
            'author' => $game->author->username,
            'scoreCount' => $game->scores->count(),
            'gamePath' => $latestVersion ? "/games/{$game->slug}/{$latestVersion->version}/" : null
        ]);
    }

    // POST /api/v1/games/:slug/upload
    public function upload(Request $request, $slug)
    {
        $game = Game::where('slug', $slug)->first();
        if (!$game) {
            return response()->json(['status' => 'not-found', 'message' => 'Not found'], 404);
        }

        if ($game->author_id !== $request->user()->id) {
            return response('User is not author of the game', 403)->header('Content-Type', 'text/plain');
        }

        $validator = Validator::make($request->all(), [
            'zipfile' => 'required|mimes:zip',
        ]);

        if ($validator->fails()) {
            return response($validator->errors()->first(), 400)->header('Content-Type', 'text/plain');
        }

        $latestVersion = $game->versions()->max('version') ?? 0;
        $newVersion = $latestVersion + 1;

        $zipFile = $request->file('zipfile');
        $storagePath = "games/{$game->slug}/{$newVersion}";

        // Extract ZIP
        if (!class_exists('\ZipArchive')) {
            return response('PHP Zip extension is not installed or enabled. Please enable it in php.ini.', 500)
                ->header('Content-Type', 'text/plain');
        }

        $zip = new \ZipArchive;
        if ($zip->open($zipFile->getPathname()) === TRUE) {
            // Check if directory exists
            if (!Storage::disk('public')->exists($storagePath)) {
                Storage::disk('public')->makeDirectory($storagePath);
            }

            $zip->extractTo(storage_path("app/public/{$storagePath}"));
            $zip->close();
        } else {
            return response('Failed to extract zip', 500)->header('Content-Type', 'text/plain');
        }

        // Check for thumbnail.png
        $thumbnailPath = null;
        if (Storage::disk('public')->exists("{$storagePath}/thumbnail.png")) {
            $thumbnailPath = "storage/{$storagePath}/thumbnail.png";
        }

        GameVersion::create([
            'game_id' => $game->id,
            'version' => $newVersion,
            'storage_path' => $storagePath,
            'thumbnail_path' => $thumbnailPath,
        ]);

        return response()->json(['status' => 'success'], 201);
    }

    // PUT /api/v1/games/:slug
    public function update(Request $request, $slug)
    {
        $game = Game::where('slug', $slug)->first();
        if (!$game) {
            return response()->json(['status' => 'not-found', 'message' => 'Not found'], 404);
        }

        if ($game->author_id !== $request->user()->id) {
            return response()->json(['status' => 'forbidden', 'message' => 'You are not the game author'], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|min:3|max:60',
            'description' => 'required|min:0|max:200',
        ]);

        if ($validator->fails()) {
            return $this->validationResponse($validator);
        }

        $game->update([
            'title' => $request->title,
            'description' => $request->description,
        ]);

        return response()->json(['status' => 'success']);
    }

    // DELETE /api/v1/games/:slug
    public function destroy(Request $request, $slug)
    {
        $game = Game::where('slug', $slug)->first();
        if (!$game) {
            return response()->json(['status' => 'not-found', 'message' => 'Not found'], 404);
        }

        if ($game->author_id !== $request->user()->id) {
            return response()->json(['status' => 'forbidden', 'message' => 'You are not the game author'], 403);
        }

        // Deleting files
        Storage::disk('public')->deleteDirectory("games/{$game->slug}");

        $game->delete();

        return response()->noContent();
    }

    // GET /api/v1/games/:slug/scores
    public function getScores($slug)
    {
        $game = Game::where('slug', $slug)->first();
        if (!$game) {
            return response()->json(['status' => 'not-found', 'message' => 'Not found'], 404);
        }

        $scores = Score::where('game_id', $game->id)
            ->with('user')
            ->select('user_id', \DB::raw('max(score) as score'), \DB::raw('max(created_at) as timestamp'))
            ->groupBy('user_id')
            ->orderBy('score', 'desc')
            ->get();

        return response()->json([
            'scores' => $scores->map(function ($s) {
                return [
                    'username' => $s->user->username,
                    'score' => $s->score,
                    'timestamp' => \Carbon\Carbon::parse($s->timestamp)->toISOString()
                ];
            })
        ]);
    }

    // POST /api/v1/games/:slug/scores
    public function postScore(Request $request, $slug)
    {
        $game = Game::where('slug', $slug)->first();
        if (!$game) {
            return response()->json(['status' => 'not-found', 'message' => 'Not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'score' => 'required|numeric'
        ]);

        if ($validator->fails()) {
            return $this->validationResponse($validator);
        }

        Score::create([
            'game_id' => $game->id,
            'user_id' => $request->user()->id,
            'score' => $request->score
        ]);

        return response()->json(['status' => 'success'], 201);
    }


    public function serveFile(Request $request, $slug, $version, $path = 'index.html')
    {
        // If path is not set (accessing the base version URL)
        // We need to ensure there's a trailing slash so relative paths resolve correctly in the browser.
        // We check the raw request path to see if it ends with the version number without a slash.
        if ($path === 'index.html' && str_ends_with($request->getPathInfo(), "/{$version}")) {
            return redirect($request->getRequestUri() . '/index.html');
        }

        $storagePath = "games/{$slug}/{$version}/{$path}";

        if (!Storage::disk('public')->exists($storagePath)) {
            return response()->json(['status' => 'not-found', 'message' => 'Not found'], 404);
        }

        $file = Storage::disk('public')->path($storagePath);

        return response()->file($file);
    }

    private function validationResponse($validator)
    {
        $violations = [];
        foreach ($validator->errors()->messages() as $field => $messages) {
            $violations[$field] = ['message' => $messages[0]];
        }

        return response()->json([
            'status' => 'invalid',
            'message' => 'Request body is not valid.',
            'violations' => $violations
        ], 400);
    }
}
