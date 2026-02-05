const Footer = () => {
    return (
        <footer style={{ marginTop: '5rem', padding: '3rem 0', borderTop: '1px solid var(--border-glass)', textAlign: 'center' }}>
            <div className="container">
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    &copy; {new Date().getFullYear()} GamePlay Platform. All rights reserved.
                    <br />
                    Built for LKS 2026 Web Technologies Competition.
                </p>
            </div>
        </footer>
    );
};

export default Footer;
