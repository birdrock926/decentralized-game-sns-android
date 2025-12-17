# PostgreSQL をローカルネットワークで開ける手順（自宅サーバー想定）

> サーバー上で作業してください。Cloudflare Tunnel には影響しません。安全のため、作業後に必要最低限の IP に絞るか、不要なら閉じてください。

## 1. postgresql.conf を編集（リッスンアドレス）
```
# 例: /etc/postgresql/15/main/postgresql.conf など
listen_addresses = '*'
```
`*` が不安ならサーバーの LAN IP（例: `192.168.0.2`）だけにしてもOK。

## 2. pg_hba.conf で LAN を許可
```
# 例: /etc/postgresql/15/main/pg_hba.conf
host    all    all    192.168.0.0/24    md5
```
必要なセグメントだけに絞ってください（/24 は例）。

## 3. ファイアウォールを開放（Linux ufw の例）
```
sudo ufw allow from 192.168.0.0/24 to any port 5432 proto tcp
```
Windows サーバーなら「Windows Defender ファイアウォールの許可されたアプリ」または `netsh advfirewall firewall add rule ...` で 5432 を許可してください。

## 4. PostgreSQL 再起動
```
sudo systemctl restart postgresql
```
Windows の場合は「PostgreSQL サービス」を再起動。

## 5. 接続テスト（LAN クライアントから）
```
psql "postgresql://<user>:<pass>@192.168.0.2:5432/gamestats_db"
```

## 6. Prisma / アプリ側の DATABASE_URL 例
```
DATABASE_URL="postgresql://gamestats_user:PASSWORD@192.168.0.2:5432/gamestats_db"
```

## セキュリティ注意
- 必要なときだけポートを開けるか、IP を絞ること。
- 可能なら SSH トンネル経由での接続にする（LAN を開けずに済む）。
- 開放状態を残さないよう、作業後に ufw / Windows FW ルールを見直すこと。
