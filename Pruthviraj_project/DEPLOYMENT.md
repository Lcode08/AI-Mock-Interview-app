# LMS Deployment Guide

This document outlines the CI/CD pipeline and deployment process for the Learning Management System.

## Architecture Overview

- **Frontend**: Angular application deployed to AWS S3 + CloudFront
- **Backend**: Node.js API deployed to AWS EC2 using Docker
- **Database**: MongoDB Atlas
- **CI/CD**: GitHub Actions

## Required GitHub Secrets

Configure the following secrets in your GitHub repository settings:

### AWS Configuration
- `AWS_ACCESS_KEY_ID`: AWS access key for deployment
- `AWS_SECRET_ACCESS_KEY`: AWS secret key for deployment
- `AWS_REGION`: AWS region (default: us-east-1)
- `AWS_S3_BUCKET`: S3 bucket name for frontend hosting
- `CLOUDFRONT_DISTRIBUTION_ID`: CloudFront distribution ID

### EC2 Configuration
- `SSH_HOST`: EC2 instance public IP or domain
- `SSH_USERNAME`: EC2 username (usually ec2-user)
- `SSH_PRIVATE_KEY`: Private key for EC2 SSH access

### Application Configuration
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret
- `S3_BUCKET_NAME`: S3 bucket for file uploads
- `RAZORPAY_KEY_ID`: Razorpay payment gateway key
- `RAZORPAY_SECRET`: Razorpay payment gateway secret
- `GOOGLE_CLIENT_ID`: Google OAuth client ID

## Deployment Process

### Automatic Deployment
1. Push code to `master` or `main` branch
2. GitHub Actions automatically triggers deployment
3. Backend is deployed to EC2 using Docker
4. Frontend is built and deployed to S3
5. CloudFront cache is invalidated
6. Health checks verify deployment success

### Manual Deployment
You can also trigger deployment manually:
1. Go to GitHub Actions tab
2. Select "Deploy Full Stack Application" workflow
3. Click "Run workflow"

## Local Development

### Backend
```bash
cd LMS-api
npm install
cp .env.example .env  # Configure your environment variables
npm run dev
```

### Frontend
```bash
cd LMS-Frontend
npm install
npm start
```

## Production URLs

- **Frontend**: https://learncomplexity.com
- **Backend API**: https://api.learncomplexity.com

## Troubleshooting

### Common Issues

1. **Deployment fails with "Permission denied"**
   - Check SSH key configuration
   - Ensure EC2 security groups allow SSH access

2. **Backend health check fails**
   - Check EC2 instance logs: `sudo docker-compose logs`
   - Verify environment variables are set correctly

3. **Frontend not updating**
   - Check S3 sync logs
   - Verify CloudFront invalidation completed

4. **Database connection issues**
   - Verify MongoDB Atlas IP whitelist includes EC2 IP
   - Check MONGO_URI format and credentials

### Monitoring

- **Backend logs**: `sudo docker-compose logs -f`
- **Container status**: `sudo docker-compose ps`
- **System resources**: `htop` or `docker stats`

## Security Notes

- All sensitive data is stored in GitHub Secrets
- EC2 instance uses non-root user in Docker container
- HTTPS is enforced for all production traffic
- Database connections use encrypted connections

## Maintenance

### Updating Dependencies
1. Update package.json files
2. Test locally
3. Push to master branch
4. Automatic deployment will handle the rest

### Scaling
- Frontend: Automatically scales via CloudFront CDN
- Backend: Can be scaled by updating EC2 instance size or using load balancer

## Support

For deployment issues, check:
1. GitHub Actions logs
2. EC2 instance logs
3. CloudWatch logs (if configured)
4. S3 bucket policies and permissions