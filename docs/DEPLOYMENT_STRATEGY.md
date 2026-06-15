# Estrategia de Despliegue a Producción

## 🎯 Objetivos

- Despliegue seguro y escalable
- Minimizar downtime
- Monitoreo continuo
- Rollback fácil

## 🏗️ Opciones de Despliegue

### Opción 1: Docker Compose (Recomendado para inicio)

**Requisitos**
- VPS con Docker
- Dominio propio
- Certificado SSL

**Setup**
```bash
# Clonar repo
git clone https://github.com/tu-repo.git
cd biblioteca-system

# Configurar variables
cp .env.example .env
# Editar .env con valores de producción

# Levantar servicios
docker-compose -f docker-compose.yml up -d

# Configurar Nginx como reverse proxy
# Configurar certbot para SSL
```

### Opción 2: Kubernetes (Escalable)

**Requisitos**
- Cluster k8s (DigitalOcean, AWS EKS, GCP GKE)
- kubectl configurado
- Helm (opcional)

**Manifests**
```yaml
# deployment.yml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: biblioteca-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: biblioteca-api
  template:
    metadata:
      labels:
        app: biblioteca-api
    spec:
      containers:
      - name: api
        image: tu-repo/biblioteca-api:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: url
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: jwt-secret
              key: secret
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /api/v1/health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/v1/health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: biblioteca-api-service
spec:
  type: LoadBalancer
  selector:
    app: biblioteca-api
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
```

### Opción 3: Plataformas Managadas

#### Railway
```bash
# Instalar CLI
npm i -g @railway/cli

# Conectar proyecto
railway init

# Deploy
railway up
```

#### Render
```bash
# Conectar repo a Render
# Agregar environment variables
# Auto-deploy on push
```

#### Vercel (Solo Frontend)
```bash
# Para Angular frontend
vercel deploy
```

## 🔧 Configuración de Producción

### Variables de Entorno Críticas
```env
# Seguridad - CAMBIAR TODAS
JWT_SECRET=generate-with-openssl-rand-hex-64
MINIO_ROOT_PASSWORD=strong-password-32-chars

# Base de datos
DATABASE_URL=postgresql://user:pass@db-host:5432/biblioteca_prod

# CORS
CORS_ORIGIN=https://tudominio.com

# Email
SMTP_USER=noreply@tudominio.com
SMTP_PASSWORD=app-password

# API
NODE_ENV=production
API_PORT=3000
```

### Database Hardening
```sql
-- Crear usuario de aplicación
CREATE USER app_user WITH PASSWORD 'strong-password';

-- Otorgar permisos limitados
GRANT CONNECT ON DATABASE biblioteca_prod TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;

-- Backups automáticos
BACKUP DATABASE TO '/backups/db-backup-daily.sql';
```

### MinIO Configuración
```bash
# Crear bucket dedicado
mc mb minio/biblioteca-prod

# Configurar política
mc policy set public minio/biblioteca-prod

# Configurar versionado
mc version enable minio/biblioteca-prod

# Configurar lifecyle (cleanup)
mc ilm import minio/biblioteca-prod < lifecycle.json
```

## 🚀 CI/CD Pipeline

### GitHub Actions
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node
      uses: actions/setup-node@v3
      with:
        node-version: 20
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm run test
    
    - name: Run linter
      run: npm run lint
    
    - name: Build
      run: npm run build
    
    - name: Build Docker image
      run: |
        docker build -f docker/Dockerfile.api -t biblioteca-api:latest .
        docker tag biblioteca-api:latest ${{ secrets.DOCKER_REGISTRY }}/biblioteca-api:latest
    
    - name: Push to registry
      run: |
        docker login -u ${{ secrets.DOCKER_USER }} -p ${{ secrets.DOCKER_PASS }}
        docker push ${{ secrets.DOCKER_REGISTRY }}/biblioteca-api:latest
    
    - name: Deploy
      run: |
        # SSH a servidor de producción
        ssh -i ${{ secrets.DEPLOY_KEY }} deploy@prod-server << 'EOF'
        cd /app
        docker pull biblioteca-api:latest
        docker-compose up -d
        EOF
```

## 📊 Monitoreo y Alertas

### Health Check Endpoint
```typescript
@Get('health')
@ApiOperation({ summary: 'Health check' })
async health() {
  const dbHealth = await this.prisma.$queryRaw`SELECT 1`;
  const minioHealth = await this.filesService.healthCheck();
  
  return {
    status: 'ok',
    database: dbHealth ? 'connected' : 'disconnected',
    minio: minioHealth ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  };
}
```

### Logs Centralizados (ELK Stack)
```docker
# docker-compose con Elasticsearch
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.0.0
    environment:
      - discovery.type=single-node
    ports:
      - "9200:9200"

  kibana:
    image: docker.elastic.co/kibana/kibana:8.0.0
    ports:
      - "5601:5601"
```

### Alertas
- CPU > 80%
- Memory > 85%
- Database connection failed
- API response time > 1s
- Error rate > 1%

## 🔄 Estrategia de Actualizaciones

### Despliegue Azul-Verde
```bash
# 1. Desplegar nueva versión en "Green"
docker run -d --name api-green biblioteca-api:v2.0.0

# 2. Verificar salud
curl http://localhost:3001/health

# 3. Cambiar traffic a Green
# (actualizar load balancer)

# 4. Mantener Blue para rollback
docker kill api-green  # si algo falla
```

### Canary Deployment
- 10% tráfico a versión nueva
- Monitorear métricas
- Si OK: aumentar gradualmente
- Si error: rollback automático

## 🔐 Seguridad en Producción

### SSL/TLS
```bash
# Instalar Certbot
apt-get install certbot python3-certbot-nginx

# Generar certificado
certbot certonly --standalone -d tudominio.com

# Renovación automática
certbot renew --quiet --no-eff-email
```

### Firewall Rules
```bash
# Permitir solo puertos necesarios
ufw allow 22/tcp     # SSH
ufw allow 80/tcp     # HTTP
ufw allow 443/tcp    # HTTPS
ufw deny incoming

# PostgreSQL solo desde app
ufw allow from APP_SERVER to any port 5432
```

### Backup & Recovery
```bash
# Backup diario
0 2 * * * pg_dump postgresql://user@localhost/biblioteca_prod | gzip > /backups/db-$(date +\%Y\%m\%d).sql.gz

# Backup MinIO
0 3 * * * mc mirror minio/biblioteca-prod /backups/minio-backup/

# Retención: 30 días
find /backups -name "db-*.sql.gz" -mtime +30 -delete
```

## 📈 Escalabilidad

### Base de Datos
```sql
-- Read Replicas
CREATE PUBLICATION api_pub FOR ALL TABLES;

-- Connection Pooling con PgBouncer
listen_addr = localhost
listen_port = 6432
databases
  biblioteca = host=localhost port=5432 user=app_user
```

### Cache (Redis)
```typescript
// apps/api/src/modules/cache/redis.module.ts
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-redis-store';

CacheModule.register({
  isGlobal: true,
  store: redisStore,
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  ttl: 300, // 5 min
})
```

### CDN (Para frontend)
```
Cloudflare / AWS CloudFront
- Cache estático
- Compresión automática
- DDoS protection
```

## ✅ Pre-Despliegue Checklist

- [ ] Todos los tests pasan
- [ ] Coverage > 80%
- [ ] Linter sin errores
- [ ] Documentación actualizada
- [ ] Variables de entorno configuradas
- [ ] SSL certificado válido
- [ ] Backups configurados
- [ ] Monitoreo activo
- [ ] Load balancer probado
- [ ] Rollback plan documentado

## 📞 Equipo Respuesta

| Rol | Persona | Contacto |
|-----|---------|----------|
| Lead DevOps | - | - |
| DBA | - | - |
| On-Call | - | - |

## 🆘 Incident Response

**Si algo falla:**
1. Alertas automáticas
2. Escalada a on-call
3. Análisis de logs (Kibana)
4. Decisión: Fix o Rollback
5. Comunicación a usuarios

---

**Tiempo de despliegue:** < 5 minutos
**RTO:** < 15 minutos
**RPO:** < 1 hora
