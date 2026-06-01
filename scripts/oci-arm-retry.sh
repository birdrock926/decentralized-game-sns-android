#!/bin/bash

# OCI Armインスタンス自動作成スクリプト（容量不足対策）
# VM.Standard.A1.Flexが取得できるまで自動リトライします

# 使い方:
# 1. OCI CLIをインストール・設定
# 2. 以下の変数を編集
# 3. ./scripts/oci-arm-retry.sh を実行

# ====================================
# 設定（必ず編集してください）
# ====================================

# コンパートメントOCID（OCIコンソールで確認）
COMPARTMENT_ID="ocid1.compartment.oc1..aaaaaaaa..."

# サブネットOCID（OCIコンソールで確認）
SUBNET_ID="ocid1.subnet.oc1.ap-tokyo-1.aaaaaaaa..."

# Ubuntu 22.04 ImageのOCID（リージョンごとに異なる）
# 取得方法: oci compute image list --compartment-id $COMPARTMENT_ID --operating-system "Canonical Ubuntu" --operating-system-version "22.04"
IMAGE_ID="ocid1.image.oc1.ap-tokyo-1.aaaaaaaa..."

# インスタンス名
INSTANCE_NAME="gamestats-app"

# SSH公開鍵（~/.ssh/id_rsa.pub の内容をコピペ）
SSH_PUBLIC_KEY="ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ..."

# OCPU数（無料枠: 最大4）
OCPU_COUNT=4

# メモリ（GB）（無料枠: 最大24GB）
MEMORY_GB=24

# ====================================
# 設定ここまで
# ====================================

# 色付きログ
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${BLUE}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

# Availability Domainのリストを取得
log_info "Availability Domainのリストを取得中..."
AD_LIST=$(oci iam availability-domain list --compartment-id "$COMPARTMENT_ID" --query 'data[].name' --raw-output)

if [ -z "$AD_LIST" ]; then
    log_error "Availability Domainの取得に失敗しました"
    exit 1
fi

log_success "Availability Domain: $(echo "$AD_LIST" | tr '\n' ', ')"

# 試行回数
ATTEMPT=0
MAX_ATTEMPTS=1000  # 最大試行回数（必要に応じて変更）
RETRY_INTERVAL=30  # リトライ間隔（秒）

log_info "インスタンス作成を開始します（最大 $MAX_ATTEMPTS 回試行）"
log_info "リトライ間隔: ${RETRY_INTERVAL}秒"
echo ""

while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    ATTEMPT=$((ATTEMPT + 1))

    # Availability Domainをローテーション
    for AD in $AD_LIST; do
        log_info "試行 #${ATTEMPT}: Availability Domain = $AD"

        # インスタンス作成を試行
        RESULT=$(oci compute instance launch \
            --compartment-id "$COMPARTMENT_ID" \
            --availability-domain "$AD" \
            --shape "VM.Standard.A1.Flex" \
            --shape-config "{\"ocpus\":${OCPU_COUNT},\"memoryInGBs\":${MEMORY_GB}}" \
            --image-id "$IMAGE_ID" \
            --subnet-id "$SUBNET_ID" \
            --display-name "$INSTANCE_NAME" \
            --assign-public-ip true \
            --ssh-authorized-keys-file <(echo "$SSH_PUBLIC_KEY") \
            2>&1)

        # 成功したかチェック
        if echo "$RESULT" | grep -q "\"id\": \"ocid1.instance"; then
            log_success "インスタンス作成に成功しました！"
            echo ""
            echo "========================================="
            echo "✅ インスタンス作成完了"
            echo "========================================="
            echo "$RESULT" | grep -E "(id|display-name|lifecycle-state)"
            echo ""

            # Public IPを取得
            INSTANCE_ID=$(echo "$RESULT" | grep -o '"id": "ocid1.instance[^"]*' | cut -d'"' -f4)
            sleep 5

            VNIC_ID=$(oci compute instance list-vnics --instance-id "$INSTANCE_ID" --query 'data[0].id' --raw-output)
            PUBLIC_IP=$(oci network vnic get --vnic-id "$VNIC_ID" --query 'data."public-ip"' --raw-output)

            echo "Public IP: $PUBLIC_IP"
            echo ""
            echo "次のステップ:"
            echo "1. SSH接続: ssh -i ~/.ssh/YOUR_KEY ubuntu@$PUBLIC_IP"
            echo "2. セットアップスクリプト実行: ./scripts/oci-setup.sh"
            echo ""

            exit 0
        fi

        # エラーメッセージをチェック
        if echo "$RESULT" | grep -q "Out of capacity"; then
            log_warn "容量不足: $AD"
        elif echo "$RESULT" | grep -q "LimitExceeded"; then
            log_error "リソース制限に達しました"
            echo "$RESULT"
            exit 1
        else
            log_error "不明なエラー"
            echo "$RESULT"
        fi

        # 次のADを試す前に少し待つ
        sleep 2
    done

    # すべてのADで失敗した場合、待機してリトライ
    log_info "${RETRY_INTERVAL}秒後にリトライします..."
    sleep $RETRY_INTERVAL
done

log_error "最大試行回数（$MAX_ATTEMPTS）に達しました"
log_info "時間を置いて再度実行してください"
exit 1
