# Oracle Cloud Infrastructure (OCI) データベース構成ガイド

このガイドでは、Oracle Cloud Infrastructure (OCI) でこのアプリケーションをデプロイする際のデータベース構成について説明します。

## 目次

- [推奨データベースオプション](#推奨データベースオプション)
- [オプション1: Oracle Autonomous Database（推奨）](#オプション1-oracle-autonomous-database推奨)
- [オプション2: OCI MySQL Database Service](#オプション2-oci-mysql-database-service)
- [オプション3: PostgreSQL on Compute](#オプション3-postgresql-on-compute)
- [OCIデプロイメント構成](#ociデプロイメント構成)
- [コスト比較](#コスト比較)
- [パフォーマンス最適化](#パフォーマンス最適化)

---

## 推奨データベースオプション

OCIでのデプロイメントには、以下の3つの主要なデータベースオプションがあります：

| オプション | 推奨度 | 理由 |
|-----------|-------|------|
| **Oracle Autonomous Database** | ⭐⭐⭐⭐⭐ | フルマネージド、自動スケーリング、高性能 |
| **OCI MySQL Database Service** | ⭐⭐⭐⭐ | フルマネージド、Prisma完全対応 |
| **PostgreSQL on Compute** | ⭐⭐⭐ | 最大の柔軟性、手動管理必要 |

---

## オプション1: Oracle Autonomous Database（推奨）

### 概要

Oracle Autonomous Database (ADB) は、完全に管理された自己修復型データベースサービスです。

### メリット

- ✅ **完全自動化**: パッチ適用、バックアップ、チューニングが自動
- ✅ **高可用性**: 99.995% SLA
- ✅ **自動スケーリング**: トラフィックに応じて自動でリソース調整
- ✅ **セキュリティ**: Always Encrypted、自動脅威検出
- ✅ **Always Free Tier**: 開発・テスト用に無料で利用可能
- ✅ **高性能**: Exadataインフラ上で動作

### デメリット

- ❌ **Prisma制限**: Oracleデータベースは Prisma でのサポートが限定的
- ❌ **学習曲線**: Oracle SQLの知識が必要
- ❌ **移行作業**: 既存のPrismaスキーマの変更が必要

### セットアップ手順

#### 1. Autonomous Database の作成

```bash
# OCI CLIでの作成
oci db autonomous-database create \
  --compartment-id <compartment-ocid> \
  --db-name GameStatsDB \
  --display-name "GameStats Production DB" \
  --admin-password <strong-password> \
  --cpu-core-count 1 \
  --data-storage-size-in-tbs 1 \
  --db-workload OLTP \
  --is-free-tier true  # Always Free Tierの場合
```

#### 2. 接続情報の取得

1. OCIコンソールで Autonomous Database に移動
2. "DB Connection" をクリック
3. Wallet をダウンロード（セキュア接続用）
4. 接続文字列を取得

#### 3. Prismaでの接続（Oracle用）

**注意**: Prismaは現在、MySQLとPostgreSQLを主にサポートしています。Oracleデータベースを使用する場合は、別のORMまたは直接SQLクライアントを検討してください。

**代替案**: MySQL Database Service を使用（次のセクション参照）

---

## オプション2: OCI MySQL Database Service（推奨）

### 概要

MySQL Database Service は、OCIのフルマネージドMySQLサービスです。**Prismaと完全互換**で、移行が最も簡単です。

### メリット

- ✅ **Prisma完全対応**: コード変更最小限
- ✅ **フルマネージド**: 自動バックアップ、パッチ適用
- ✅ **高性能**: HeatWave統合で分析クエリが高速化
- ✅ **スケーラビリティ**: 簡単にスケールアップ/ダウン
- ✅ **コスト効率**: 使用した分だけ課金
- ✅ **高可用性**: 自動フェイルオーバー

### セットアップ手順

#### 1. MySQL DB System の作成

```bash
# OCI CLIでの作成
oci mysql db-system create \
  --compartment-id <compartment-ocid> \
  --shape-name MySQL.VM.Standard.E3.1.8GB \
  --subnet-id <subnet-ocid> \
  --admin-username admin \
  --admin-password <strong-password> \
  --availability-domain <AD-name> \
  --display-name "GameStats MySQL DB" \
  --data-storage-size-in-gbs 50
```

**または OCIコンソールから:**

1. Databases → MySQL → DB Systems
2. "Create DB System" をクリック
3. 以下を設定:
   - **Name**: GameStats-MySQL-Production
   - **Shape**: MySQL.VM.Standard.E3.1.8GB（1 OCPU, 8GB RAM）
   - **Storage**: 50GB（開始時）
   - **Network**: VCNとサブネットを選択
   - **Admin Credentials**: 強力なパスワードを設定

#### 2. エンドポイントの取得

作成後、以下の情報を取得：

- **Hostname**: `gamestats-mysql.mysql.database.oraclecloud.com`
- **Port**: `3306`
- **Username**: `admin`
- **Password**: 設定したパスワード

#### 3. Prismaスキーマの更新

`prisma/schema.prisma`:

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// 既存のモデル定義はそのまま
```

#### 4. 環境変数の設定

`.env`:

```env
# MySQL Database Service接続文字列
DATABASE_URL="mysql://admin:<password>@gamestats-mysql.mysql.database.oraclecloud.com:3306/gamestats?sslmode=require"

# 本番環境ではSSL必須
MYSQL_SSL_CA="/path/to/ca-cert.pem"
```

#### 5. マイグレーションの実行

```bash
# ローカルからSSHトンネル経由で接続（開発時）
ssh -L 3306:gamestats-mysql.mysql.database.oraclecloud.com:3306 opc@<bastion-host>

# マイグレーション実行
npx prisma migrate deploy

# Prisma Client再生成
npx prisma generate
```

#### 6. ネットワーク設定

**セキュリティリストの設定:**

```bash
# MySQLポート3306へのアクセスを許可
oci network security-list-rule add \
  --security-list-id <security-list-ocid> \
  --protocol 6 \
  --source <app-subnet-cidr> \
  --destination-port-range '{"min": 3306, "max": 3306}'
```

**または:**
- VCN → Security Lists → イングレスルール追加
- ソース: アプリケーションサブネット CIDR
- 宛先ポート: 3306
- プロトコル: TCP

---

## オプション3: PostgreSQL on Compute

### 概要

Compute インスタンス上に PostgreSQL をセットアップします。最大の柔軟性がありますが、手動管理が必要です。

### メリット

- ✅ **完全な制御**: すべてのPostgreSQL機能にアクセス
- ✅ **Prisma完全対応**: 最良の互換性
- ✅ **拡張機能**: PostGIS、pg_trgmなど自由にインストール
- ✅ **コスト**: 小規模なら最も安価

### デメリット

- ❌ **手動管理**: バックアップ、パッチ適用、監視を自分で行う
- ❌ **高可用性**: 自分で構築する必要あり
- ❌ **運用負荷**: DBAタスクが発生

### セットアップ手順

#### 1. Compute インスタンスの作成

```bash
# Compute インスタンス作成
oci compute instance launch \
  --compartment-id <compartment-ocid> \
  --availability-domain <AD-name> \
  --shape VM.Standard.E3.Flex \
  --shape-config '{"ocpus":1,"memoryInGBs":8}' \
  --image-id <ubuntu-22.04-image-ocid> \
  --subnet-id <subnet-ocid> \
  --display-name "GameStats-PostgreSQL" \
  --assign-public-ip true
```

#### 2. PostgreSQLのインストール

```bash
# SSHでインスタンスに接続
ssh ubuntu@<public-ip>

# PostgreSQL 15 インストール
sudo apt update
sudo apt install -y postgresql-15 postgresql-contrib-15

# PostgreSQL起動
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### 3. データベースとユーザーの作成

```bash
# postgresユーザーに切り替え
sudo -u postgres psql

# データベース作成
CREATE DATABASE gamestats;

# ユーザー作成
CREATE USER gamestats_user WITH PASSWORD '<strong-password>';

# 権限付与
GRANT ALL PRIVILEGES ON DATABASE gamestats TO gamestats_user;

# 終了
\q
```

#### 4. リモート接続の設定

`/etc/postgresql/15/main/postgresql.conf`:

```conf
listen_addresses = '*'
max_connections = 100
```

`/etc/postgresql/15/main/pg_hba.conf`:

```conf
# IPv4 local connections:
host    all             all             0.0.0.0/0               scram-sha-256
host    all             all             ::/0                    scram-sha-256
```

```bash
# PostgreSQL再起動
sudo systemctl restart postgresql
```

#### 5. ファイアウォール設定

```bash
# UFW設定
sudo ufw allow 5432/tcp
sudo ufw allow 22/tcp
sudo ufw enable
```

#### 6. Prisma接続設定

`.env`:

```env
DATABASE_URL="postgresql://gamestats_user:<password>@<public-ip>:5432/gamestats?sslmode=require"
```

#### 7. SSL設定（推奨）

```bash
# SSL証明書生成
sudo openssl req -new -x509 -days 365 -nodes -text \
  -out /etc/ssl/certs/server.crt \
  -keyout /etc/ssl/private/server.key \
  -subj "/CN=<public-ip>"

# 権限設定
sudo chmod 600 /etc/ssl/private/server.key
sudo chown postgres:postgres /etc/ssl/private/server.key /etc/ssl/certs/server.crt
```

`postgresql.conf`に追加:

```conf
ssl = on
ssl_cert_file = '/etc/ssl/certs/server.crt'
ssl_key_file = '/etc/ssl/private/server.key'
```

---

## OCIデプロイメント構成

### 推奨アーキテクチャ

```
┌─────────────────────────────────────────────────┐
│           OCI Region (Tokyo/Osaka)              │
│                                                 │
│  ┌───────────────────────────────────────────┐  │
│  │  VCN (Virtual Cloud Network)              │  │
│  │                                           │  │
│  │  ┌─────────────────┐  ┌──────────────┐  │  │
│  │  │  Public Subnet  │  │ Private Subnet│  │  │
│  │  │                 │  │                │  │  │
│  │  │ ┌────────────┐  │  │ ┌───────────┐ │  │  │
│  │  │ │Load Balancer│  │  │ │MySQL DB   │ │  │  │
│  │  │ └──────┬─────┘  │  │ │Service    │ │  │  │
│  │  │        │        │  │ └───────────┘ │  │  │
│  │  │ ┌──────▼─────┐  │  │               │  │  │
│  │  │ │ Compute    │  │  │               │  │  │
│  │  │ │ Instances  │───┼──┼───────────────│  │  │
│  │  │ │ (App)      │  │  │               │  │  │
│  │  │ └────────────┘  │  │               │  │  │
│  │  └─────────────────┘  └──────────────┘  │  │
│  └───────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### ネットワーク設定

**VCN (Virtual Cloud Network)**:
- CIDR: `10.0.0.0/16`

**パブリックサブネット**:
- CIDR: `10.0.1.0/24`
- 用途: Load Balancer, Bastion Host
- インターネットゲートウェイ経由で外部アクセス

**プライベートサブネット**:
- CIDR: `10.0.2.0/24`
- 用途: Application Compute, MySQL Database
- NATゲートウェイ経由でアウトバウンドのみ

### セキュリティベストプラクティス

1. **データベースはプライベートサブネットに配置**
2. **Bastion Hostを使用した管理アクセス**
3. **SSL/TLS暗号化を強制**
4. **IAMポリシーで最小権限の原則**
5. **定期的な自動バックアップ**
6. **Cloud Guardで脅威検出**
7. **VPNまたはFastConnectで企業ネットワークと接続**

---

## コスト比較

### Always Free Tier（無料枠）

OCIは業界最高レベルの無料枠を提供：

| リソース | 無料枠 |
|---------|--------|
| **Compute** | VM.Standard.E2.1.Micro x2（1GB RAM各）|
| **Block Storage** | 200GB |
| **Load Balancer** | 1x 10Mbps |
| **Autonomous Database** | 2x Always Free（1 OCPU, 20GB各）|

### 有料プラン（小規模運用）

**オプション1: MySQL Database Service**
- MySQL DB System（1 OCPU, 8GB RAM）: ~$50/月
- Compute Instance（1 OCPU, 8GB RAM）: ~$50/月
- Block Storage（100GB）: ~$3/月
- **合計: 約 $103/月**

**オプション2: PostgreSQL on Compute**
- Compute Instance（2 OCPU, 16GB RAM）: ~$100/月
- Block Storage（200GB）: ~$6/月
- **合計: 約 $106/月**

**オプション3: Autonomous Database**
- ADB（1 OCPU）: ~$50/月
- Compute Instance: ~$50/月
- **合計: 約 $100/月**

### 中規模運用（1000+ ユーザー）

- MySQL Database Service（4 OCPU, 32GB RAM）: ~$200/月
- Compute Instances（2x 2 OCPU）: ~$200/月
- Load Balancer: ~$20/月
- Object Storage（1TB）: ~$25/月
- **合計: 約 $445/月**

---

## パフォーマンス最適化

### 1. コネクションプーリング

Prismaの接続プール設定:

```typescript
// lib/prisma.ts
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  log: ['query', 'info', 'warn', 'error'],
  // 接続プール設定
  connection_limit: 10,  // 同時接続数
  pool_timeout: 20,      // タイムアウト（秒）
});
```

### 2. データベースインデックス

既存のPrismaスキーマには最適化されたインデックスが含まれています：

```prisma
model Post {
  @@index([gameId, createdAt])
  @@index([platform, gameId, createdAt])
  @@index([isDeleted, createdAt])
}

model User {
  @@index([isPremium, premiumUntil])
}
```

### 3. キャッシング戦略

**Redis on OCI:**
```bash
# Oracle Container Engine for Kubernetes (OKE)でRedisをデプロイ
kubectl apply -f redis-deployment.yaml
```

**アプリケーション側:**
```typescript
import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: 6379,
  password: process.env.REDIS_PASSWORD,
});

// ゲーム情報をキャッシュ
const cachedGame = await redis.get(`game:${gameId}`);
if (cachedGame) {
  return JSON.parse(cachedGame);
}
```

### 4. 読み取りレプリカ

**MySQL Database Service:**
```bash
# 読み取りレプリカ作成
oci mysql replica create \
  --db-system-id <primary-db-ocid> \
  --display-name "GameStats-Read-Replica"
```

**Prisma設定:**
```env
# プライマリ（書き込み用）
DATABASE_URL="mysql://admin:password@primary-host:3306/gamestats"

# レプリカ（読み取り専用）
DATABASE_READER_URL="mysql://admin:password@replica-host:3306/gamestats"
```

---

## まとめ

### 推奨構成（用途別）

| 用途 | 推奨DB | 理由 |
|-----|--------|------|
| **開発・テスト** | PostgreSQL on Compute (Always Free) | コスト0、完全な制御 |
| **小規模本番** | MySQL Database Service | フルマネージド、Prisma互換 |
| **中〜大規模本番** | MySQL Database Service + HeatWave | 高性能、分析機能 |
| **Oracle環境統合** | Autonomous Database | 既存Oracleインフラとの統合 |

### 次のステップ

1. ✅ OCIアカウント作成
2. ✅ VCNとサブネットの設定
3. ✅ MySQL Database Service の作成（推奨）
4. ✅ Prismaマイグレーション実行
5. ✅ アプリケーションのデプロイ
6. ✅ 監視とアラートの設定

---

## 参考リンク

- [OCI MySQL Database Service](https://www.oracle.com/mysql/)
- [Oracle Autonomous Database](https://www.oracle.com/autonomous-database/)
- [OCI Always Free Tier](https://www.oracle.com/cloud/free/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [OCI Architecture Center](https://docs.oracle.com/solutions/)
