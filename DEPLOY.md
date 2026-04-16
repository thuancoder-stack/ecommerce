# Deploy React Ecommerce

## 1. Tao repo Git va day len GitHub

Tu thu muc project:

```powershell
cd "C:\Users\Admin\Desktop\React Ecommerce"
git init -b main
git add .
git commit -m "Prepare Vercel and Render deployment"
git remote add origin https://github.com/<github-username>/<repo-name>.git
git push -u origin main
```

Tren GitHub, tao repo moi va khong tick `Add a README`, `.gitignore`, hay `license` de tranh xung dot commit dau tien.

Tai lieu tham khao:
- GitHub create repo: https://docs.github.com/articles/creating-a-new-repository

## 2. Deploy backend `server-ai` len Render

Project da co san file `render.yaml`, `server-ai/.env.example` va script `npm start`.

Hai cach deploy:

### Cach A: dung Blueprint

1. Push code len GitHub.
2. Vao Render, chon `New > Blueprint`.
3. Chon repo nay. Render se doc file `render.yaml` o root repo.
4. Dien cac env var bat buoc:
   - `OPENAI_API_KEY`
   - `CORS_ORIGINS`
5. Deploy.

### Cach B: tao Web Service thu cong

1. Vao Render, chon `New > Web Service`.
2. Chon repo nay.
3. Cau hinh:
   - Root Directory: `server-ai`
   - Runtime: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Them env var:
   - `OPENAI_API_KEY=...`
   - `CORS_ORIGINS=https://ten-app-vercel.vercel.app`
   - `CHAT_MODEL=gpt-4o-mini`
   - `EMBEDDING_MODEL=text-embedding-3-small`
   - `USE_EMBEDDINGS=0`
   - `RATE_MAX=60`
5. Sau khi deploy xong, copy URL Render. Vi du: `https://react-ecommerce-ai.onrender.com`

Tai lieu tham khao:
- Render Blueprint spec: https://render.com/docs/blueprint-spec
- Render env vars: https://render.com/docs/environment-variables

## 3. Deploy frontend len Vercel

Project da co san `vercel.json` de tranh loi `404` khi reload route React Router.

1. Vao Vercel, chon `Add New > Project`.
2. Import repo GitHub.
3. Cau hinh frontend:
   - Framework Preset: `Vite`
   - Root Directory: de mac dinh o root repo
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Them env var tren Vercel theo file `.env.local.example`:
   - `VITE_APIKEY`
   - `VITE_AUTHDOMAIN`
   - `VITE_PROJECTID`
   - `VITE_STORAGEBUCKET`
   - `VITE_MESSAGINGSENDERID`
   - `VITE_APPID`
   - `VITE_AI_API_BASE=https://ten-service-render.onrender.com`
   - `VITE_ADMIN_EMAILS=admin@gmail.com`
5. Deploy.

Tai lieu tham khao:
- Vercel project config: https://vercel.com/docs/project-configuration/project-settings

## 4. Thu tu deploy dung

1. Deploy Render truoc de lay URL backend.
2. Gan URL do vao `VITE_AI_API_BASE` tren Vercel.
3. Deploy Vercel.
4. Quay lai Render, cap nhat `CORS_ORIGINS` bang dung domain Vercel.
5. Redeploy Render neu ban vua doi `CORS_ORIGINS`.

## 5. Luu y rieng cho project nay

- Build frontend da tu dong copy cac tai nguyen dang duoc tham chieu bang duong dan `/src/...` vao `public/src/...` trong luc deploy, nen khong can sua tay tung hinh.
- `SingleProduct` da duoc sua de khong con fetch truc tiep tu `/src/products.json`.
- Neu sau nay doi domain frontend, nho doi lai `CORS_ORIGINS` tren Render.
