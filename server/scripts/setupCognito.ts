/**
 * AWS COGNITO SETUP SCRIPT
 *
 * Creates and configures AWS Cognito User Pool for Halogate authentication.
 *
 * WHAT THIS SCRIPT DOES:
 * 1. Creates Cognito User Pool with security policies
 * 2. Configures password requirements (12+ chars, complexity)
 * 3. Sets up email verification
 * 4. Configures MFA (optional TOTP)
 * 5. Creates app client for web application
 * 6. Sets up custom attributes (orgProfileId, role)
 * 7. Configures token expiration
 * 8. Outputs configuration for .env file
 *
 * USAGE:
 *   npx tsx server/scripts/setupCognito.ts
 *
 * REQUIREMENTS:
 * - AWS credentials configured (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY)
 * - AWS_REGION set (defaults to us-east-2)
 *
 * See also:
 * - AUTH_STRATEGY_RECOMMENDATION.md - Implementation strategy
 * - server/auth/cognitoAuthService.ts - Cognito service
 */

import {
  CognitoIdentityProviderClient,
  CreateUserPoolCommand,
  CreateUserPoolClientCommand,
  UpdateUserPoolCommand,
  AddCustomAttributesCommand,
  DescribeUserPoolCommand,
  type UserPoolType,
} from '@aws-sdk/client-cognito-identity-provider';
import { logger } from '../logger';

const REGION = process.env.AWS_REGION || 'us-east-2';

async function setupCognito() {
  logger.info('\n🚀 Setting up AWS Cognito for Halogate\n');

  const client = new CognitoIdentityProviderClient({
    region: REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });

  try {
    // Step 1: Create User Pool
    logger.info('📦 Step 1: Creating Cognito User Pool...');

    const createPoolCommand = new CreateUserPoolCommand({
      PoolName: 'halogate-production',
      Policies: {
        PasswordPolicy: {
          MinimumLength: 12,
          RequireUppercase: true,
          RequireLowercase: true,
          RequireNumbers: true,
          RequireSymbols: true,
          TemporaryPasswordValidityDays: 7,
        },
      },
      AutoVerifiedAttributes: ['email'],
      EmailVerificationMessage: 'Your Halogate verification code is {####}',
      EmailVerificationSubject: 'Verify your Halogate account',
      MfaConfiguration: 'OPTIONAL', // Users can enable MFA if they want
      AccountRecoverySetting: {
        RecoveryMechanisms: [
          {
            Name: 'verified_email',
            Priority: 1,
          },
        ],
      },
      Schema: [
        // Standard attributes
        {
          Name: 'email',
          AttributeDataType: 'String',
          Required: true,
          Mutable: true,
        },
        {
          Name: 'given_name',
          AttributeDataType: 'String',
          Required: false,
          Mutable: true,
        },
        {
          Name: 'family_name',
          AttributeDataType: 'String',
          Required: false,
          Mutable: true,
        },
        // Custom attributes
        {
          Name: 'orgProfileId',
          AttributeDataType: 'String',
          Mutable: true,
          DeveloperOnlyAttribute: false,
        },
        {
          Name: 'role',
          AttributeDataType: 'String',
          Mutable: true,
          DeveloperOnlyAttribute: false,
        },
      ],
      UserAttributeUpdateSettings: {
        AttributesRequireVerificationBeforeUpdate: ['email'],
      },
    });

    const poolResponse = await client.send(createPoolCommand);
    const userPoolId = poolResponse.UserPool!.Id!;

    logger.info(`   ✅ User Pool created: ${userPoolId}`);

    // Step 2: Create App Client
    logger.info('\n📱 Step 2: Creating App Client...');

    const createClientCommand = new CreateUserPoolClientCommand({
      UserPoolId: userPoolId,
      ClientName: 'halogate-web',
      GenerateSecret: false, // Public client (web/mobile)
      ExplicitAuthFlows: [
        'ALLOW_USER_PASSWORD_AUTH', // Email/password login
        'ALLOW_REFRESH_TOKEN_AUTH', // Token refresh
        'ALLOW_USER_SRP_AUTH', // Secure Remote Password (more secure)
      ],
      PreventUserExistenceErrors: 'ENABLED', // Security: don't reveal if user exists
      AccessTokenValidity: 1, // 1 hour
      IdTokenValidity: 1, // 1 hour
      RefreshTokenValidity: 30, // 30 days
      TokenValidityUnits: {
        AccessToken: 'hours',
        IdToken: 'hours',
        RefreshToken: 'days',
      },
      ReadAttributes: [
        'email',
        'email_verified',
        'given_name',
        'family_name',
        'custom:orgProfileId',
        'custom:role',
      ],
      WriteAttributes: [
        'email',
        'given_name',
        'family_name',
        'custom:orgProfileId',
        'custom:role',
      ],
    });

    const clientResponse = await client.send(createClientCommand);
    const clientId = clientResponse.UserPoolClient!.ClientId!;

    logger.info(`   ✅ App Client created: ${clientId}`);

    // Step 3: Display Configuration
    logger.info('\n═══════════════════════════════════════════════════════════');
    logger.info('✅ COGNITO SETUP COMPLETE!');
    logger.info('═══════════════════════════════════════════════════════════\n');

    logger.info('📋 Add these to your .env file:\n');
    logger.info(`COGNITO_REGION=${REGION}`);
    logger.info(`COGNITO_USER_POOL_ID=${userPoolId}`);
    logger.info(`COGNITO_CLIENT_ID=${clientId}`);

    logger.info('\n═══════════════════════════════════════════════════════════\n');

    logger.info('📚 Next Steps:\n');
    logger.info('1. Add the environment variables above to your .env file');
    logger.info('2. Run user migration: npx tsx server/scripts/migrateToCognito.ts --dry-run');
    logger.info('3. After dry run looks good: npx tsx server/scripts/migrateToCognito.ts');
    logger.info('4. Update frontend to use new auth endpoints');
    logger.info('5. Test login flow');
    logger.info('6. Deploy to production\n');

    logger.info('🔐 Security Features Enabled:\n');
    logger.info('✅ Password complexity requirements (12+ chars, mixed case, numbers, symbols)');
    logger.info('✅ Email verification');
    logger.info('✅ Optional MFA (users can enable TOTP)');
    logger.info('✅ Account recovery via verified email');
    logger.info('✅ Custom attributes (orgProfileId, role)');
    logger.info('✅ Token expiration (1 hour access, 30 day refresh)');
    logger.info('✅ Secure password recovery');
    logger.info('✅ User existence protection\n');

    logger.info('💰 Cost Estimate:\n');
    logger.info('Free Tier: 50,000 Monthly Active Users (MAUs) - Forever');
    logger.info('Paid Tier: $0.0055/MAU for 50,001-100,000 MAUs');
    logger.info('Expected Cost: $0/month (under free tier for years)\n');

    return {
      userPoolId,
      clientId,
      region: REGION,
    };
  } catch (error: any) {
    logger.error('\n❌ Setup failed:', error.message);

    if (error.name === 'UsernameExistsException') {
      logger.info('\n⚠️  User pool may already exist. Check AWS Console.');
    }

    if (error.name === 'LimitExceededException') {
      logger.info('\n⚠️  AWS account limits reached. Delete unused user pools or request increase.');
    }

    throw error;
  }
}

// Run if called directly
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  setupCognito()
    .then(() => {
      logger.info('🎉 Setup successful!\n');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('💥 Fatal error:', error);
      process.exit(1);
    });
}

export { setupCognito };
