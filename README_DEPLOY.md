# 🚀 Deploy Rápido - 5 Minutos

## ⚡ Opção Mais Rápida: Render + Vercel

### 1️⃣ Backend no Render (2 min)

1. Acesse: https://render.com → Login com GitHub
2. **New** → **Web Service**
3. Conecte seu repositório
4. Configure:
   - **Name**: `qbusiness-api`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Plan**: **Free**
5. Clique **Create Web Service**
6. ✅ Sua API: `https://qbusiness-api.onrender.com`

### 2️⃣ Frontend no Vercel (2 min)

1. Acesse: https://vercel.com → Login com GitHub
2. **Import Project** → Selecione repositório
3. Configure:
   - **Root Directory**: `frontend`
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Environment Variables**:
   - `VITE_API_URL` = `https://qbusiness-api.onrender.com`
5. Clique **Deploy**
6. ✅ Seu Dashboard: `https://seu-projeto.vercel.app`

### 3️⃣ Pronto! 🎉

Acesse a URL do Vercel e use o dashboard!

---

## 📝 Notas Importantes

- ⚠️ Render Free "dorme" após 15min. Primeira requisição pode demorar ~30s
- ✅ Vercel sempre ativo e rápido
- 🔒 Credenciais AWS ficam no navegador (localStorage), não no servidor
- 🌐 Ambos oferecem HTTPS automático

---

## 🔄 Atualizações Automáticas

- **Render**: Deploy automático a cada push na branch `main`
- **Vercel**: Deploy automático a cada push na branch `main`

---

## 🆘 Problemas?

1. **Backend não responde**: Verifique logs no Render
2. **Frontend não conecta**: Confirme `VITE_API_URL` no Vercel
3. **CORS error**: Backend já está configurado para aceitar qualquer origem

