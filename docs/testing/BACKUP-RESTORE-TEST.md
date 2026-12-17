# Isolated recovery results

Windows, PostgreSQL 18, synthetic QA database only. tests/recovery.mjs generated a temporary key, streamed five AES-GCM archives, verified ciphertext digests, restored db.dump into rehearsal_fd5b24839162, matched counts for all 41 public tables and compared four file fixture contents after extraction. A wrong key was rejected. No production data was read by this exercise. The temporary key was not retained. The test retained synthetic archives, recovered plaintext and the disposable database pending approved cleanup. Treat missing completion and verification markers as failure.

This demonstrates a local recovery path. It does not validate production roles, point-in-time recovery, storage replication, real key escrow or Linux and Docker execution. See [recovery procedure](../database/RESTORATION-GUIDE.md).
