_このドキュメントはClaude Sonnet 4によって作成されました_
_手動デプロイの手順は検証していません_

# Azure App Service - Next.js 15 Example

このリポジトリは、Next.js 15アプリケーションをAzure App Serviceにデプロイするためのサンプルプロジェクトです。GitHub ActionsによるCI/CDパイプラインを使用して、自動デプロイを実現します。

## 📁 プロジェクト構成

```
app-service-example-public/
├── .github/
│   └── workflows/
│       └── main_example-app.yml    # GitHub Actions ワークフロー
├── example-app/                    # Next.js アプリケーション
│   ├── src/
│   │   └── app/
│   │       ├── layout.tsx
│   │       ├── page.tsx
│   │       └── globals.css
│   ├── public/
│   ├── package.json
│   ├── next.config.ts             # Standalone出力設定
│   └── tsconfig.json
└── README.md
```

## 🚀 技術スタック

- **フレームワーク**: Next.js 15.5.0
- **ランタイム**: React 19.1.0
- **言語**: TypeScript 5
- **スタイリング**: Tailwind CSS 4
- **デプロイ先**: Azure App Service
- **CI/CD**: GitHub Actions
- **Node.js**: 22.x

## ⚙️ 主要な設定

### Next.js設定（next.config.ts）
```typescript
const nextConfig: NextConfig = {
  output: "standalone",
};
```

### ビルドスクリプト（package.json）
```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build && cp -r .next/static .next/standalone/.next/ && cp -r public .next/standalone/",
    "start": "node .next/standalone/server.js"
  }
}
```

## 🔧 ローカル開発

### 前提条件
- Node.js 22.x
- npm または yarn

### セットアップ手順

1. リポジトリをクローン
```bash
git clone <repository-url>
cd app-service-example-public/example-app
```

2. 依存関係をインストール
```bash
npm install
```

3. 開発サーバーを起動
```bash
npm run dev
```

4. ブラウザでアクセス
```
http://localhost:3000
```

## 🌐 Azure App Serviceへのデプロイ

### 自動デプロイ

GitHub Actionsによる自動デプロイが設定されています。

#### 必要な設定

1. **ワークフローファイルの有効化**
   ```bash
   # .github/workflows/ディレクトリで実行
   mv main_example-app.yml.example main_example-app.yml
   ```

2. **Azure App Serviceの作成**
   - Node.js 22.x ランタイムで作成
   - Linux App Serviceを推奨

3. **GitHub Secretsの設定**
   以下のシークレットをGitHubリポジトリに設定：
   ```
   AZUREAPPSERVICE_CLIENTID
   AZUREAPPSERVICE_TENANTID  
   AZUREAPPSERVICE_SUBSCRIPTIONID
   ```

4. **ワークフロー設定の更新**
   `.github/workflows/main_example-app.yml`で以下を設定：
   ```yaml
   env:
     APP_SERVICE_NAME: "YOUR_APP_SERVICE_NAME"  # 実際のApp Service名に変更
   ```

#### デプロイトリガー
- `main`ブランチへのプッシュ
- `example-app/`ディレクトリ内のファイル変更
- 手動実行（workflow_dispatch）

#### デプロイ時間
通常、デプロイには**約5分程度**かかります。この時間には以下の処理が含まれます：
- 依存関係のインストール
- Next.jsアプリケーションのビルド
- アーティファクトの作成とアップロード
- Azure App Serviceへのデプロイと起動

デプロイの進行状況は、GitHubの「Actions」タブで確認できます。

### 手動デプロイ

Azure CLIを使用した手動デプロイも可能です：

```bash
# ビルド
cd example-app
npm run build

# Azure CLIでデプロイ
az webapp deployment source config-zip \
  --resource-group <resource-group> \
  --name <app-service-name> \
  --src release.zip
```

## 📝 Azure App Service用の最適化

### Standaloneビルド
- `output: "standalone"`設定により、必要最小限のファイルでデプロイ
- サーバーレス環境に最適化

### 起動スクリプト
- `node .next/standalone/server.js`でアプリケーションを起動
- App Serviceの`PM2`などのプロセス管理ツールと互換

### 静的ファイル処理
- ビルド時に静的ファイルとpublicディレクトリをstandaloneディレクトリにコピー
- App Serviceの静的ファイル配信を最適化

## 🔍 トラブルシューティング

### よくある問題

1. **ビルドエラー**
   - Node.jsバージョンが22.xであることを確認
   - 依存関係の再インストールを試行

2. **デプロイエラー**
   - GitHub Secretsが正しく設定されているか確認
   - App Service名が正しいか確認

3. **起動エラー**
   - App ServiceのログをAzure Portalで確認
   - 起動コマンドが正しく設定されているか確認

### ログの確認方法

Azure Portal > App Service > ログストリーム でリアルタイムログを確認できます。

## 📚 参考リンク

- [Next.js Documentation](https://nextjs.org/docs)
- [Azure App Service Documentation](https://docs.microsoft.com/azure/app-service/)
- [GitHub Actions Documentation](https://docs.github.com/actions)
- [Azure CLI Documentation](https://docs.microsoft.com/cli/azure/)



