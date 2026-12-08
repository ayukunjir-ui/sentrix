# Sentrix

Defensive security checker. Current feature: Website Trust Analyzer (passive checks only).

## Run it (Windows)
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt
    uvicorn app.main:app --reload

Open http://127.0.0.1:8000

## Test
    pytest

## Layout
    app/main.py                  API + serves the page
    app/security.py              SSRF guard (blocks private/internal addresses)
    app/analyzers/scoring.py     shared findings + risk score
    app/analyzers/website.py     website checks
    static/index.html            the page
    tests/                       pytest tests

## Next steps
1. Reputation lookups (Google Safe Browsing, VirusTotal, URLhaus) inside analyze_website()
2. app/analyzers/email.py (reuse the same scoring)
3. app/analyzers/domain.py + DNS TXT ownership check
4. Report page
