# Production Deployment Checklist

## Pre-Deployment

### 1. Environment Variables
- [ ] Copy `.env.example` to `.env.production`
- [ ] Set `DATABASE_URL` with production database credentials
- [ ] Generate secure `NEXTAUTH_SECRET` (min 32 characters)
- [ ] Set `NEXTAUTH_URL` to production domain
- [ ] Configure payment provider API keys (Wave, Orange Money, Stripe)
- [ ] Set `NODE_ENV=production`
- [ ] Configure Redis URL if using caching
- [ ] Set up Sentry DSN for error monitoring

### 2. Database
- [ ] Run database migrations: `npx prisma migrate deploy`
- [ ] Verify database indexes are created
- [ ] Set up automated backups (daily recommended)
- [ ] Configure connection pooling
- [ ] Test database connectivity

### 3. Security
- [ ] Verify all npm vulnerabilities are fixed: `npm audit`
- [ ] Ensure TypeScript strict mode is enabled
- [ ] Verify CSP headers are configured correctly
- [ ] Set up rate limiting (Redis recommended for production)
- [ ] Configure CORS allowed origins
- [ ] Enable HTTPS/TLS certificates
- [ ] Set up firewall rules

### 4. Performance
- [ ] Enable Redis caching
- [ ] Configure CDN for static assets
- [ ] Optimize images (use Next.js Image component)
- [ ] Enable gzip/brotli compression
- [ ] Set up database query monitoring
- [ ] Configure connection pooling

### 5. Monitoring & Logging
- [ ] Set up Sentry for error tracking
- [ ] Configure application logs
- [ ] Set up uptime monitoring
- [ ] Configure alerts for critical errors
- [ ] Set up performance monitoring (APM)
- [ ] Configure log aggregation

### 6. Testing
- [ ] Run all unit tests: `npm test`
- [ ] Run E2E tests: `npm run test:e2e`
- [ ] Verify test coverage >80%
- [ ] Test payment flows in sandbox mode
- [ ] Test all AI agents
- [ ] Verify webhook endpoints

## Deployment Methods

### Method 1: Docker Deployment (Recommended)

```bash
# 1. Build Docker image
docker build -t axel:latest .

# 2. Run with docker-compose
docker-compose up -d

# 3. Run database migrations
docker-compose exec app npx prisma migrate deploy

# 4. Verify health
curl http://localhost:3000/api/health
```

### Method 2: Manual Deployment

```bash
# 1. Install dependencies
npm ci --production

# 2. Generate Prisma client
npx prisma generate

# 3. Run database migrations
npx prisma migrate deploy

# 4. Build application
npm run build

# 5. Start application
npm start
```

### Method 3: Cloud Platform (Vercel/AWS/Azure)

#### Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

#### AWS (ECS/Fargate)
1. Push Docker image to ECR
2. Create ECS task definition
3. Deploy to ECS cluster
4. Configure load balancer
5. Set up auto-scaling

## Post-Deployment

### 1. Verification
- [ ] Check application is accessible
- [ ] Verify health endpoint: `/api/health`
- [ ] Test login functionality
- [ ] Test ride booking flow
- [ ] Test payment processing
- [ ] Verify AI agents are responding
- [ ] Check database connectivity
- [ ] Verify Redis caching (if enabled)

### 2. Monitoring
- [ ] Check Sentry for errors
- [ ] Monitor application logs
- [ ] Check performance metrics
- [ ] Verify uptime monitoring
- [ ] Check database performance
- [ ] Monitor API response times

### 3. Security
- [ ] Verify HTTPS is working
- [ ] Check security headers
- [ ] Test rate limiting
- [ ] Verify CORS configuration
- [ ] Check authentication flows
- [ ] Test webhook security

## Rollback Plan

If deployment fails:

```bash
# Docker rollback
docker-compose down
docker-compose up -d --build <previous-version>

# Database rollback
npx prisma migrate resolve --rolled-back <migration-name>
```

## Maintenance

### Daily
- [ ] Check error logs
- [ ] Monitor uptime
- [ ] Review security alerts

### Weekly
- [ ] Review performance metrics
- [ ] Check database backups
- [ ] Review audit logs
- [ ] Update dependencies (if needed)

### Monthly
- [ ] Security audit
- [ ] Performance optimization review
- [ ] Database optimization
- [ ] Cost analysis

## Emergency Contacts

- **Technical Lead**: [Contact Info]
- **DevOps**: [Contact Info]
- **Database Admin**: [Contact Info]
- **Security Team**: [Contact Info]

## Useful Commands

```bash
# Check application status
docker-compose ps

# View logs
docker-compose logs -f app

# Restart application
docker-compose restart app

# Database backup
docker-compose exec postgres pg_dump -U axel axel > backup.sql

# Database restore
docker-compose exec -T postgres psql -U axel axel < backup.sql

# Check health
curl http://localhost:3000/api/health

# Monitor resources
docker stats
```

## Troubleshooting

### Application won't start
1. Check environment variables
2. Verify database connectivity
3. Check logs: `docker-compose logs app`
4. Verify port availability

### Database connection issues
1. Check DATABASE_URL
2. Verify database is running
3. Check network connectivity
4. Verify credentials

### Performance issues
1. Check database query performance
2. Verify Redis is working
3. Check memory usage
4. Review slow query logs

### Payment issues
1. Verify API keys are correct
2. Check webhook endpoints
3. Review payment provider logs
4. Test in sandbox mode first

## Support

For issues or questions:
- Documentation: `/docs`
- GitHub Issues: [Repository URL]
- Email: support@greent.sn
