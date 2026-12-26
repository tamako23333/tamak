"""Create a one-use invitation for a fresh local test database."""
from pathlib import Path
import hashlib
import secrets
import tempfile
import time


def main():
    code = secrets.token_hex(24)
    digest = hashlib.sha256(code.encode()).hexdigest()
    now = int(time.time() * 1000)
    expiry = now + 86400000
    path = Path(tempfile.gettempdir()) / "tamako-local-owner.sql"
    path.write_text(
        "INSERT INTO tickets(digest,role,created,expiry) "
        f"SELECT '{digest}','admin',{now},{expiry} "
        "WHERE NOT EXISTS (SELECT 1 FROM members) "
        "AND NOT EXISTS (SELECT 1 FROM tickets WHERE role='admin' "
        f"AND revoked=0 AND expiry>{now});\n",
        encoding="utf8",
    )
    print("Local test only. Valid for one day on a fresh database.")
    print(code)


if __name__ == "__main__":
    main()
