# AWS Marketplace - IAM Permissions Fix

**Issue**: "Don't have permission to update public profile" error
**Cause**: Missing IAM permissions for AWS Marketplace seller operations

---

## Solution 1: Use Root Account (Fastest)

1. **Log out** of your current AWS session
2. **Log in as root user** (the email you created the AWS account with)
   - Go to https://console.aws.amazon.com/
   - Click "Sign in to Console"
   - Choose "Root user"
   - Enter your root email and password

3. **Navigate to AWS Marketplace Management Portal**
   - Go to https://aws.amazon.com/marketplace/management/
   - You should now have full permissions

**Root access has all permissions by default**, so this will definitely work.

---

## Solution 2: Add IAM Permissions to Your Current User (Better for Production)

If you're logged in as an IAM user (not root), that user needs these permissions:

### Step 1: Identify Your Current User

```bash
# Run this to see who you're logged in as
aws sts get-caller-identity
```

Output will show:

```json
{
  "UserId": "AIDAI...",
  "Account": "123456789012",
  "Arn": "arn:aws:iam::123456789012:user/YourUserName"
}
```

### Step 2: Add Marketplace Permissions

**Option A: Use AWS Console (Easiest)**

1. Log in as root or an IAM admin
2. Go to **IAM Console** → https://console.aws.amazon.com/iam/
3. Click **Users** → Select your user
4. Click **Add permissions** → **Attach policies directly**
5. Search for and attach these policies:
   - ✅ **AWSMarketplaceSellerFullAccess** (managed policy)
   - ✅ **AWSMarketplaceSellerProductsFullAccess** (managed policy)
6. Click **Add permissions**

**Option B: Use AWS CLI**

```bash
# Replace YOUR_USER_NAME with your actual IAM username
aws iam attach-user-policy \
  --user-name YOUR_USER_NAME \
  --policy-arn arn:aws:iam::aws:policy/AWSMarketplaceSellerFullAccess

aws iam attach-user-policy \
  --user-name YOUR_USER_NAME \
  --policy-arn arn:aws:iam::aws:policy/AWSMarketplaceSellerProductsFullAccess
```

**Option C: Create Custom Policy (Most Secure)**

If you want minimal permissions:

1. Go to **IAM Console** → **Policies** → **Create policy**
2. Choose **JSON** tab
3. Paste this policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "aws-marketplace:PutSellerProfile",
        "aws-marketplace:GetSellerProfile",
        "aws-marketplace:UpdateSellerProfile",
        "aws-marketplace:CreateProduct",
        "aws-marketplace:DescribeProducts",
        "aws-marketplace:UpdateProduct",
        "aws-marketplace:ListProducts",
        "aws-marketplace:ViewReports",
        "aws-marketplace:ViewMarketing",
        "aws-marketplace-management:*"
      ],
      "Resource": "*"
    }
  ]
}
```

4. Name it: `HalogateMarketplaceSeller`
5. Attach to your user

---

## Solution 3: Seller Registration Not Complete

If you're logged in as root and still get the error, you may need to complete seller registration:

### Step 1: Check Registration Status

1. Go to https://aws.amazon.com/marketplace/management/seller-settings/
2. Check if you see:
   - ✅ **Business verification**: Complete
   - ⚠️ **Tax information**: Pending (W-9/W-8 form)
   - ⚠️ **Banking information**: Pending

### Step 2: Complete Missing Steps

**If Tax Information is Pending:**

1. Go to **Seller Settings** → **Tax & Regulatory**
2. Complete W-9 (US) or W-8 (non-US) form
3. This takes 5-10 minutes

**If Banking Information is Pending:**

1. Go to **Seller Settings** → **Payment Information**
2. Add your bank account details
3. AWS will verify with 2 micro-deposits (1-2 business days)

### Step 3: Wait for Full Approval

After completing all steps, AWS may take **1-2 business days** to fully activate your seller account.

---

## Solution 4: Browser/Cache Issue

Sometimes AWS Console has caching issues:

1. **Clear browser cache** (Ctrl+Shift+Delete)
2. **Try incognito/private window**
3. **Try different browser** (Chrome vs Firefox)
4. **Log out completely and log back in**

---

## Verification: Check if It Worked

After applying permissions, verify:

1. Go to https://aws.amazon.com/marketplace/management/
2. Click **"Seller Settings"**
3. Try to edit your **Public Seller Profile**

**If you can edit it**: ✅ Permissions fixed!
**If still blocked**: Try Solution 1 (root user) or contact AWS Support

---

## AWS Support (If Nothing Works)

If you still can't access the seller profile after trying all solutions:

1. **Go to AWS Support Center**: https://console.aws.amazon.com/support/
2. **Create a case**:
   - **Category**: Account and Billing
   - **Type**: Account
   - **Subject**: "Cannot access AWS Marketplace Seller Profile after business verification"
   - **Description**: "I received business verification email on [date], but get 'no permission' error when trying to update seller profile. My AWS Account ID is [your-account-id]."
3. **Expected response**: 4-24 hours

**AWS Support is free for billing/account issues.**

---

## Quick Diagnostic

Run these commands to check your setup:

```bash
# 1. Check who you're logged in as
aws sts get-caller-identity

# 2. Check your IAM permissions
aws iam list-attached-user-policies --user-name YOUR_USER_NAME

# 3. Check if Marketplace seller account exists
aws marketplace-catalog describe-entity \
  --catalog "AWSMarketplace" \
  --entity-id "YOUR_SELLER_ACCOUNT_ID"
```

---

## Most Likely Solution

**90% of the time, this is fixed by:**

1. Logging in as **root user** instead of IAM user
2. OR adding **AWSMarketplaceSellerFullAccess** policy to your IAM user

Try those first before contacting support.

---

**Status**: Troubleshooting guide ready
**Next**: Try Solution 1 (root user) or Solution 2 (IAM permissions)
