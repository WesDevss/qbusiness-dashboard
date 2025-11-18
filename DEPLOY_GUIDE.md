# 🚀 Guia de Deploy Gratuito - Dashboard Amazon Q Business

## 📋 Opções Recomendadas (100% Gratuitas)

### **Opção 1: Render.com (Backend) + Vercel (Frontend)** ⭐ RECOMENDADO
- ✅ Backend sempre ativo (com sleep após 15min de inatividade)
- ✅ Frontend com CDN global
- ✅ Fácil configuração
- ✅ Domínios gratuitos

### **Opção 2: Railway.app (Backend) + Netlify (Frontend)**
- ✅ Backend sempre ativo
- ✅ Frontend fácil
- ✅ Boa performance

---

## 🔧 OPÇÃO 1: Render + Vercel (Passo a Passo)

### **PARTE 1: Deploy do Backend (FastAPI) no Render.com**

#### 1. Preparar o projeto
Crie um arquivo `render.yaml` na raiz do projeto:

```yaml
services:
  - type: web
    name: qbusiness-api
    env: python
    buildCommand: pip install -r requirements.txt
    startCommand: uvicorn main:app --host 0.0.0.0 --port $PORT
    envVars:
      - key: PYTHON_VERSION
        value: 3.11.0
```

#### 2. Criar conta no Render.com
1. Acesse: https://render.com
2. Faça login com GitHub
3. Conecte seu repositório

#### 3. Criar Web Service
1. Dashboard → **New** → **Web Service**
2. Conecte seu repositório GitHub
3. Configure:
   - **Name**: `qbusiness-api`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Plan**: **Free**

#### 4. Variáveis de Ambiente (opcional)
Se quiser usar credenciais padrão:
- `AWS_REGION`: `us-east-1`
- (Não coloque Access Keys aqui por segurança!)

#### 5. Deploy
- Clique em **Create Web Service**
- Aguarde o build (2-5 minutos)
- Sua API estará em: `https://qbusiness-api.onrender.com`

⚠️ **Nota**: O serviço free "dorme" após 15min de inatividade. O primeiro request pode demorar ~30s para acordar.

---

### **PARTE 2: Deploy do Frontend (React) no Vercel**

#### 1. Preparar o projeto
Atualize `frontend/src/api/api.ts`:

```typescript
// Mude de:
const API_BASE_URL = 'http://127.0.0.1:8000'

// Para (URL do seu backend no Render):
const API_BASE_URL = process.env.VITE_API_URL || 'https://qbusiness-api.onrender.com'
```

Crie arquivo `frontend/.env.production`:
```
VITE_API_URL=https://qbusiness-api.onrender.com
```

#### 2. Criar conta no Vercel
1. Acesse: https://vercel.com
2. Faça login com GitHub
3. Conecte seu repositório

#### 3. Configurar Deploy
1. **Import Project** → Selecione seu repositório
2. Configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

#### 4. Variáveis de Ambiente
Adicione:
- `VITE_API_URL`: `https://qbusiness-api.onrender.com`

#### 5. Deploy
- Clique em **Deploy**
- Aguarde (1-2 minutos)
- Seu frontend estará em: `https://seu-projeto.vercel.app`

---

## 🔧 OPÇÃO 2: Railway + Netlify

### **Backend no Railway.app**

1. Acesse: https://railway.app
2. Login com GitHub
3. **New Project** → **Deploy from GitHub repo**
4. Selecione seu repositório
5. Railway detecta automaticamente Python
6. Configure:
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
7. Deploy automático!

### **Frontend no Netlify**

1. Acesse: https://netlify.com
2. Login com GitHub
3. **Add new site** → **Import from Git**
4. Selecione repositório
5. Configure:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
6. Adicione variável de ambiente:
   - `VITE_API_URL`: URL do seu backend Railway
7. Deploy!

---

## 🔒 IMPORTANTE: CORS

Atualize `main.py` para aceitar o domínio do frontend:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://seu-projeto.vercel.app",  # Adicione aqui
        "https://seu-projeto.netlify.app",  # Ou aqui
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Ou para aceitar qualquer origem (menos seguro, mas mais fácil):
```python
allow_origins=["*"]  # Apenas para desenvolvimento/teste
```

---

## 📝 Checklist Final

- [ ] Backend deployado e funcionando
- [ ] Frontend deployado e funcionando
- [ ] CORS configurado corretamente
- [ ] Variável `VITE_API_URL` configurada no frontend
- [ ] Testar acesso ao dashboard online
- [ ] Adicionar credenciais AWS no dashboard

---

## 🎯 URLs Finais

- **Backend**: `https://qbusiness-api.onrender.com` (ou Railway)
- **Frontend**: `https://seu-projeto.vercel.app` (ou Netlify)
- **API Docs**: `https://qbusiness-api.onrender.com/docs`

---

## 💡 Dicas

1. **Render Free**: Primeira requisição após sleep pode demorar ~30s
2. **Vercel**: Deploy automático a cada push no GitHub
3. **Domínios**: Ambos oferecem domínios gratuitos (.onrender.com, .vercel.app)
4. **Logs**: Ambos têm logs gratuitos para debug

---

## 🆘 Troubleshooting

### Backend não responde
- Verifique os logs no Render/Railway
- Confirme que o `startCommand` está correto
- Verifique se a porta está usando `$PORT`

### Frontend não conecta ao backend
- Verifique `VITE_API_URL` nas variáveis de ambiente
- Confirme CORS no backend
- Teste a URL do backend diretamente no navegador

### Erro de build
- Verifique se todas as dependências estão em `requirements.txt` e `package.json`
- Confirme versões do Python/Node compatíveis

