# Authentication Troubleshooting Guide

## Google OAuth Issues

### Common Errors and Solutions

#### 1. "ERR_FAILED" Network Error
**Cause**: CORS policy blocking Google OAuth requests
**Solution**: 
- Ensure your domain is added to Google OAuth console
- Check CORS configuration in backend
- Verify Google Client ID is correct

#### 2. "Server did not send the correct CORS headers"
**Cause**: Backend CORS configuration not allowing Google domains
**Solution**: Backend now includes Google domains in CORS policy

#### 3. "FedCM get() rejects with IdentityCredentialError"
**Cause**: Google's new FedCM (Federated Credential Management) API issues
**Solution**: Added `use_fedcm_for_prompt: true` to Google configuration

### Google OAuth Console Configuration

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Navigate to**: APIs & Services > Credentials
3. **Find your OAuth 2.0 Client ID**
4. **Add Authorized JavaScript origins**:
   - `https://learncomplexity.com`
   - `https://www.learncomplexity.com`
   - `http://localhost:4200` (for development)

5. **Add Authorized redirect URIs**:
   - `https://learncomplexity.com`
   - `https://www.learncomplexity.com`

### Environment Variables Required

#### Backend (.env)
```
GOOGLE_CLIENT_ID=359637331140-n3aiidmmm43k00t4ug26chr3ons9nbbb.apps.googleusercontent.com
```

#### Frontend (environment.prod.ts)
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.learncomplexity.com/',
  googleClientId: '359637331140-n3aiidmmm43k00t4ug26chr3ons9nbbb.apps.googleusercontent.com'
};
```

## JWT Token Issues

### Token Expiration
- **Default**: 1 hour expiration
- **Solution**: Implement token refresh mechanism or extend expiration

### Token Validation Errors
- **Check**: JWT_SECRET environment variable is set
- **Verify**: Token format is correct (Bearer token)
- **Debug**: Use `/api/auth/validate-token` endpoint

## CORS Configuration

### Current CORS Settings
```javascript
// Allowed origins
const allowedOrigins = [
  'https://learncomplexity.com',
  'https://www.learncomplexity.com', 
  'https://accounts.google.com'
];

// Allowed headers
allowedHeaders: [
  'Content-Type', 
  'Authorization', 
  'X-Requested-With',
  'Accept',
  'Origin',
  'Access-Control-Request-Method',
  'Access-Control-Request-Headers'
]
```

## Testing Authentication

### 1. Test Google OAuth Locally
```bash
# Start backend
cd LMS-api
npm run dev

# Start frontend  
cd LMS-Frontend
npm start

# Test at http://localhost:4200
```

### 2. Test Production Google OAuth
1. Deploy to production
2. Open browser developer tools
3. Go to https://learncomplexity.com
4. Try Google login
5. Check console for errors

### 3. Test API Endpoints
```bash
# Test backend health
curl https://api.learncomplexity.com/test

# Test Google login endpoint
curl -X POST https://api.learncomplexity.com/api/auth/google-login \
  -H "Content-Type: application/json" \
  -d '{"credential":"test_token"}'
```

## Debugging Steps

### Frontend Debugging
1. Open browser developer tools
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Verify environment variables are loaded

### Backend Debugging
1. Check server logs: `sudo docker-compose logs -f`
2. Verify environment variables: `docker exec -it <container> env`
3. Test Google OAuth client: Check if GOOGLE_CLIENT_ID is set

### Common Debug Commands
```bash
# Check if containers are running
sudo docker-compose ps

# View backend logs
sudo docker-compose logs api

# Restart containers
sudo docker-compose restart

# Check environment variables
sudo docker-compose exec api env | grep GOOGLE
```

## Security Considerations

### Production Security
- HTTPS enforced for all OAuth flows
- Secure JWT token storage
- CORS properly configured
- Environment variables secured

### Token Security
- JWT tokens expire in 1 hour
- Tokens stored in localStorage (consider httpOnly cookies for enhanced security)
- Token validation on every protected route

## Monitoring and Alerts

### Health Checks
- Backend: `/test` endpoint
- Authentication: `/api/auth/validate-token`
- Google OAuth: Monitor login success rates

### Error Monitoring
- Log all authentication failures
- Monitor CORS errors
- Track token validation failures

## Support and Maintenance

### Regular Maintenance
1. Monitor Google OAuth console for any changes
2. Update Google Client ID if needed
3. Review and rotate JWT secrets periodically
4. Monitor authentication success rates

### When to Update
- Google OAuth library updates
- Security patches
- Domain changes
- Certificate renewals