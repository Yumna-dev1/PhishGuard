
import sqlite3

def init_db():
    conn = sqlite3.connect("phishguard.db")

    conn.execute("""
        CREATE TABLE IF NOT EXISTS scan_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            url TEXT NOT NULL,
            score INTEGER,
            risk TEXT,
            scanned_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()
    conn.close()


def save_scan(url, score, risk):
    conn = sqlite3.connect("phishguard.db")

    conn.execute("""
        INSERT INTO scan_history (url, score, risk)
        VALUES (?, ?, ?)
    """, (url, score, risk))

    conn.commit()
    conn.close()


def get_history():
    conn = sqlite3.connect("phishguard.db")
    conn.row_factory = sqlite3.Row

    records = conn.execute("""
        SELECT * FROM scan_history
        ORDER BY id DESC
        LIMIT 20
    """).fetchall()

    conn.close()

    return [dict(record) for record in records]


def get_stats():
    conn = sqlite3.connect("phishguard.db")

    stats = conn.execute("""
        SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN risk = 'High' THEN 1 ELSE 0 END) AS high,
            SUM(CASE WHEN risk = 'Medium' THEN 1 ELSE 0 END) AS medium,
            SUM(CASE WHEN risk = 'Low' THEN 1 ELSE 0 END) AS low
        FROM scan_history
    """).fetchone()

    conn.close()

    return {
        "total": stats[0] or 0,
        "high": stats[1] or 0,
        "medium": stats[2] or 0,
        "low": stats[3] or 0
    }

