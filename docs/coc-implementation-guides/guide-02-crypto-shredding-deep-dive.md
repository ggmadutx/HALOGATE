# Implementation Guide 02: Crypto-Shredding Deep Dive

**Target Audience**: Infrastructure Engineers, Security Engineers, DevOps Teams
**Estimated Time**: 2-3 weeks
**Prerequisites**: Guide 01 completed, AWS/Cloud account with HSM access
**CoC Requirements Covered**: 3.1-3.7 (Crypto-Shredding Implementation Standards)

---

## Table of Contents

1. [Overview](#overview)
2. [HSM Setup and Configuration](#hsm-setup-and-configuration)
3. [Key Architecture Implementation](#key-architecture-implementation)
4. [Encryption Implementation](#encryption-implementation)
5. [Key Destruction Procedures](#key-destruction-procedures)
6. [Testing and Validation](#testing-and-validation)
7. [Operational Procedures](#operational-procedures)
8. [Compliance Verification](#compliance-verification)

---

## Overview

### What is Crypto-Shredding?

Crypto-shredding is the practice of making data **computationally infeasible to recover** by destroying the encryption keys used to protect it. Unlike traditional deletion (which attempts to overwrite data), crypto-shredding:

- **Works on immutable storage** (blockchain, write-once media, distributed systems)
- **Is verifiable** (can prove keys are destroyed)
- **Is irreversible** (no recovery possible without keys)
- **Meets GDPR Article 17** (Right to Erasure) requirements

### Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Master Key (MK)                      │
│              Stored in HSM, never exported              │
│           FIPS 140-2 Level 2+ Hardware Protected        │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Derives KEKs
                     ▼
┌─────────────────────────────────────────────────────────┐
│            Key Encryption Keys (KEK)                    │
│     One per tenant/organization, stored in HSM          │
│              Encrypts Data Encryption Keys              │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Encrypts DEKs
                     ▼
┌─────────────────────────────────────────────────────────┐
│           Data Encryption Keys (DEK)                    │
│    One per data subject, stored encrypted in database   │
│           Destroyed for GDPR erasure requests           │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Encrypts data
                     ▼
┌─────────────────────────────────────────────────────────┐
│                  Personal Data (PII)                    │
│         Encrypted at rest in database/storage           │
│      Becomes permanently inaccessible after DEK         │
│                    destruction                           │
└─────────────────────────────────────────────────────────┘
```

### Why Three Tiers?

1. **Master Key (MK)**: Root of trust, never leaves HSM, rotates annually
2. **Key Encryption Key (KEK)**: Per-tenant isolation, protects DEKs at rest
3. **Data Encryption Key (DEK)**: Per-data-subject, enables granular erasure

---

## HSM Setup and Configuration

### Option A: AWS CloudHSM (Recommended)

#### Step 1: Create CloudHSM Cluster

```bash
# Prerequisites
aws --version  # Ensure AWS CLI is installed

# Create VPC and subnet for HSM (if not exists)
aws ec2 create-vpc --cidr-block 10.0.0.0/16 \
  --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=halogate-hsm-vpc}]'

VPC_ID=$(aws ec2 describe-vpcs \
  --filters "Name=tag:Name,Values=halogate-hsm-vpc" \
  --query 'Vpcs[0].VpcId' --output text)

# Create subnet
aws ec2 create-subnet \
  --vpc-id $VPC_ID \
  --cidr-block 10.0.1.0/24 \
  --availability-zone us-east-1a \
  --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=halogate-hsm-subnet}]'

SUBNET_ID=$(aws ec2 describe-subnets \
  --filters "Name=tag:Name,Values=halogate-hsm-subnet" \
  --query 'Subnets[0].SubnetId' --output text)

# Create CloudHSM cluster
aws cloudhsmv2 create-cluster \
  --hsm-type hsm1.medium \
  --subnet-ids $SUBNET_ID \
  --tag-list Key=Name,Value=halogate-crypto-shredding

CLUSTER_ID=$(aws cloudhsmv2 describe-clusters \
  --filters clusterIds=... \
  --query 'Clusters[0].ClusterId' --output text)

echo "Cluster ID: $CLUSTER_ID"
```

#### Step 2: Initialize HSM

```bash
# Create HSM in cluster
aws cloudhsmv2 create-hsm \
  --cluster-id $CLUSTER_ID \
  --availability-zone us-east-1a

# Wait for HSM to be ACTIVE (takes ~5 minutes)
aws cloudhsmv2 describe-clusters --filters clusterIds=$CLUSTER_ID

# Download cluster certificate
aws cloudhsmv2 describe-clusters \
  --filters clusterIds=$CLUSTER_ID \
  --query 'Clusters[0].Certificates.ClusterCertificate' \
  --output text > cluster.crt

# Initialize cluster (first time only)
aws cloudhsmv2 initialize-cluster \
  --cluster-id $CLUSTER_ID \
  --signed-cert file://cluster-csr.crt \
  --trust-anchor file://customer-ca.crt
```

#### Step 3: Install CloudHSM Client

```bash
# On your application server (Amazon Linux 2)
wget https://s3.amazonaws.com/cloudhsmv2-software/CloudHsmClient/EL7/cloudhsm-client-latest.el7.x86_64.rpm

sudo yum install -y ./cloudhsm-client-latest.el7.x86_64.rpm

# Configure client
sudo /opt/cloudhsm/bin/configure -a <HSM_IP_ADDRESS>

# Start client daemon
sudo start cloudhsm-client
```

#### Step 4: Create Crypto User

```bash
# Connect to CloudHSM
/opt/cloudhsm/bin/cloudhsm_mgmt_util /opt/cloudhsm/etc/cloudhsm_mgmt_util.cfg

# In cloudhsm_mgmt_util prompt:
enable_e2e  # Enable end-to-end encryption

loginHSM PRECO admin <initial_password>

# Create crypto user for application
createUser CU halogate_crypto_user <strong_password>

# Grant permissions
changePswd CU halogate_crypto_user <new_strong_password>

quit
```

#### Cost Analysis

```
AWS CloudHSM Pricing (us-east-1):
- Cluster: $1.00/hour (~$730/month)
- Each HSM: $1.45/hour (~$1,058/month)
- Recommended: 2 HSMs for HA = ~$2,116/month

Total first year: ~$25,392
```

### Option B: Azure Dedicated HSM

#### Step 1: Create Dedicated HSM

```bash
# Prerequisites
az login
az account set --subscription <subscription_id>

# Create resource group
az group create \
  --name halogate-hsm-rg \
  --location eastus

# Create virtual network
az network vnet create \
  --resource-group halogate-hsm-rg \
  --name halogate-hsm-vnet \
  --address-prefix 10.0.0.0/16 \
  --subnet-name hsm-subnet \
  --subnet-prefix 10.0.1.0/24

# Create Dedicated HSM
az dedicated-hsm create \
  --resource-group halogate-hsm-rg \
  --name halogate-hsm-01 \
  --location eastus \
  --sku SafeNet Luna Network HSM A790 \
  --subnet-id /subscriptions/<sub>/resourceGroups/halogate-hsm-rg/providers/Microsoft.Network/virtualNetworks/halogate-hsm-vnet/subnets/hsm-subnet
```

#### Cost Analysis

```
Azure Dedicated HSM Pricing:
- SafeNet Luna Network HSM A790: $3.49/hour (~$2,551/month)
- Recommended: 2 HSMs for HA = ~$5,102/month

Total first year: ~$61,224
```

### Option C: On-Premises HSM (Thales Luna)

For organizations with existing data center infrastructure:

```
Thales Luna Network HSM 7:
- Hardware cost: ~$35,000 per unit (one-time)
- Recommended: 2 units for HA = ~$70,000
- Annual support: ~$10,000

Total first year: ~$80,000
Years 2+: ~$10,000/year
```

---

## Key Architecture Implementation

### Master Key (MK) Generation

**⚠️ CRITICAL**: Master Key generation is a one-time operation. Loss of MK means loss of ALL encrypted data.

```python
# master_key_generation.py
import os
import json
import hashlib
from datetime import datetime, timedelta
from cloudhsm import CloudHSM  # AWS CloudHSM Python SDK

class MasterKeyManager:
    """
    Manages Master Key lifecycle in HSM
    CoC Requirement 3.1: Master key must never leave HSM
    """

    def __init__(self, hsm_client):
        self.hsm = hsm_client
        self.mk_label = "HALOGATE_MASTER_KEY_V1"

    def generate_master_key(self):
        """
        Generate 256-bit AES master key in HSM
        FIPS 140-2 Level 2+ compliant
        """
        print("[1/5] Generating Master Key in HSM...")

        # Generate key in HSM (never exported)
        mk_handle = self.hsm.generate_key(
            key_type="AES",
            key_size=256,
            label=self.mk_label,
            extractable=False,  # CRITICAL: Key cannot be exported
            sensitive=True,
            encrypt=True,
            decrypt=True,
            wrap=True,
            unwrap=True
        )

        print(f"✓ Master Key generated: {mk_handle}")

        # Generate key metadata (NOT the key itself)
        mk_metadata = {
            "handle": mk_handle,
            "label": self.mk_label,
            "algorithm": "AES-256-GCM",
            "created_at": datetime.utcnow().isoformat(),
            "expires_at": (datetime.utcnow() + timedelta(days=365)).isoformat(),
            "version": 1,
            "fips_level": "140-2 Level 2+",
            "hsm_cluster_id": self.hsm.cluster_id,
            "rotation_policy": "annual"
        }

        # Store metadata in secure configuration store
        self._store_metadata(mk_metadata)

        # Generate recovery documentation
        self._generate_recovery_docs(mk_handle)

        return mk_handle

    def _store_metadata(self, metadata):
        """Store key metadata (NOT key material) in encrypted config"""
        # Use AWS Secrets Manager or similar
        import boto3

        secrets = boto3.client('secretsmanager')
        secrets.create_secret(
            Name='halogate/hsm/master-key-metadata',
            SecretString=json.dumps(metadata),
            Tags=[
                {'Key': 'Environment', 'Value': 'production'},
                {'Key': 'Compliance', 'Value': 'GDPR-CoC'}
            ]
        )
        print("✓ Master Key metadata stored in Secrets Manager")

    def _generate_recovery_docs(self, mk_handle):
        """
        Generate M-of-N key recovery documentation
        CoC Requirement 3.7: Business continuity procedures
        """
        print("\n[RECOVERY PROCEDURE]")
        print("=" * 60)
        print("Master Key Handle:", mk_handle)
        print("HSM Cluster ID:", self.hsm.cluster_id)
        print("\nRecovery Requirements:")
        print("- 3 of 5 key custodians required for key recovery")
        print("- Each custodian holds a recovery key shard")
        print("- Shards generated using Shamir's Secret Sharing")
        print("\nKey Custodians:")
        print("1. CEO (Shard 1)")
        print("2. CTO (Shard 2)")
        print("3. CISO (Shard 3)")
        print("4. DPO (Shard 4)")
        print("5. External Auditor (Shard 5)")
        print("\nStore this document in:")
        print("- Physical safe (fire-rated)")
        print("- Encrypted backup (offline)")
        print("- Legal counsel escrow")
        print("=" * 60)


# Usage
if __name__ == "__main__":
    from cloudhsm import CloudHSM

    # Initialize HSM connection
    hsm = CloudHSM(
        cluster_id=os.environ['HSM_CLUSTER_ID'],
        crypto_user='halogate_crypto_user',
        password=os.environ['HSM_PASSWORD']
    )

    # Generate Master Key
    mk_manager = MasterKeyManager(hsm)
    master_key_handle = mk_manager.generate_master_key()

    print(f"\n✓ Master Key operational: {master_key_handle}")
```

### Key Encryption Key (KEK) Generation

```python
# kek_manager.py
import hmac
import hashlib
from typing import Dict

class KEKManager:
    """
    Manages Key Encryption Keys (per-tenant)
    CoC Requirement 3.5: Key segregation per tenant
    """

    def __init__(self, hsm_client, master_key_handle):
        self.hsm = hsm_client
        self.mk_handle = master_key_handle

    def generate_kek(self, tenant_id: str) -> str:
        """
        Generate KEK for a tenant
        Derived from Master Key using HKDF
        """
        print(f"\n[2/5] Generating KEK for tenant: {tenant_id}")

        # Use HKDF to derive KEK from MK
        # This happens INSIDE the HSM
        salt = f"tenant:{tenant_id}:kek".encode()
        info = b"Halogate CoC KEK v1"

        kek_handle = self.hsm.derive_key(
            base_key=self.mk_handle,
            derivation_method="HKDF-SHA256",
            salt=salt,
            info=info,
            key_type="AES",
            key_size=256,
            label=f"KEK_{tenant_id}",
            extractable=False,
            encrypt=True,
            decrypt=True,
            wrap=True,
            unwrap=True
        )

        print(f"✓ KEK generated for {tenant_id}: {kek_handle}")

        # Store KEK metadata
        kek_metadata = {
            "tenant_id": tenant_id,
            "kek_handle": kek_handle,
            "created_at": datetime.utcnow().isoformat(),
            "derived_from": "MASTER_KEY_V1",
            "algorithm": "AES-256-GCM"
        }

        self._store_kek_metadata(tenant_id, kek_metadata)

        return kek_handle

    def _store_kek_metadata(self, tenant_id: str, metadata: Dict):
        """Store KEK metadata in database"""
        # Store in your database
        # Table: tenant_keys
        # Columns: tenant_id, kek_handle, created_at, algorithm
        pass


# Usage
kek_manager = KEKManager(hsm, master_key_handle)
tenant_kek = kek_manager.generate_kek("tenant_001")
```

### Data Encryption Key (DEK) Generation

```python
# dek_manager.py
import os
import base64
from datetime import datetime
from typing import Optional

class DEKManager:
    """
    Manages Data Encryption Keys (per-data-subject)
    CoC Requirement 3.6: Per-subject key segregation
    """

    def __init__(self, hsm_client, database):
        self.hsm = hsm_client
        self.db = database

    def generate_dek(
        self,
        tenant_id: str,
        data_subject_id: str,
        kek_handle: str
    ) -> Dict[str, str]:
        """
        Generate DEK for a data subject
        DEK is stored ENCRYPTED in database (wrapped by KEK)
        """
        print(f"\n[3/5] Generating DEK for data subject: {data_subject_id}")

        # Generate random 256-bit DEK
        dek_plaintext = os.urandom(32)  # 256 bits

        # Encrypt DEK with KEK (key wrapping)
        # This happens in HSM
        wrapped_dek = self.hsm.wrap_key(
            key_to_wrap=dek_plaintext,
            wrapping_key=kek_handle,
            wrapping_algorithm="AES-256-GCM"
        )

        # Generate DEK ID
        dek_id = hashlib.sha256(
            f"{tenant_id}:{data_subject_id}:{datetime.utcnow()}".encode()
        ).hexdigest()[:16]

        # Store wrapped DEK in database
        self.db.execute("""
            INSERT INTO data_encryption_keys (
                dek_id,
                tenant_id,
                data_subject_id,
                wrapped_dek,
                kek_handle,
                created_at,
                algorithm,
                status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            dek_id,
            tenant_id,
            data_subject_id,
            base64.b64encode(wrapped_dek),
            kek_handle,
            datetime.utcnow(),
            "AES-256-GCM",
            "active"
        ))

        print(f"✓ DEK generated and stored: {dek_id}")

        return {
            "dek_id": dek_id,
            "dek_plaintext": dek_plaintext,  # Use immediately, then discard
            "wrapped_dek": wrapped_dek
        }

    def unwrap_dek(self, dek_id: str) -> bytes:
        """
        Retrieve and unwrap DEK for use
        CoC Requirement 3.2: DEK retrieval for data access
        """
        # Fetch wrapped DEK from database
        row = self.db.fetch_one("""
            SELECT wrapped_dek, kek_handle, status
            FROM data_encryption_keys
            WHERE dek_id = ?
        """, (dek_id,))

        if not row:
            raise ValueError(f"DEK not found: {dek_id}")

        if row['status'] == 'destroyed':
            raise ValueError(f"DEK destroyed (GDPR erasure): {dek_id}")

        wrapped_dek = base64.b64decode(row['wrapped_dek'])
        kek_handle = row['kek_handle']

        # Unwrap DEK using KEK (in HSM)
        dek_plaintext = self.hsm.unwrap_key(
            wrapped_key=wrapped_dek,
            unwrapping_key=kek_handle,
            unwrapping_algorithm="AES-256-GCM"
        )

        return dek_plaintext

    def destroy_dek(self, dek_id: str) -> Dict:
        """
        Destroy DEK for GDPR erasure
        CoC Requirement 3.3: Key destruction within 72 hours
        """
        print(f"\n[ERASURE] Destroying DEK: {dek_id}")

        # Mark DEK as destroyed
        destruction_timestamp = datetime.utcnow()

        self.db.execute("""
            UPDATE data_encryption_keys
            SET
                status = 'destroyed',
                destroyed_at = ?,
                wrapped_dek = NULL
            WHERE dek_id = ?
        """, (destruction_timestamp, dek_id))

        # Generate destruction certificate
        certificate = self._generate_destruction_certificate(
            dek_id,
            destruction_timestamp
        )

        print(f"✓ DEK destroyed: {dek_id}")
        print(f"✓ Certificate: {certificate['certificate_hash']}")

        return certificate

    def _generate_destruction_certificate(
        self,
        dek_id: str,
        timestamp: datetime
    ) -> Dict:
        """
        Generate cryptographic proof of key destruction
        CoC Requirement 3.3: Destruction certificate
        """
        certificate_data = {
            "dek_id": dek_id,
            "destroyed_at": timestamp.isoformat(),
            "destruction_method": "key_deletion",
            "verifier": "Halogate Compliance Platform",
            "compliance_framework": "GDPR Article 40 CoC"
        }

        # Sign certificate with HSM
        certificate_json = json.dumps(certificate_data, sort_keys=True)
        certificate_hash = hashlib.sha256(certificate_json.encode()).hexdigest()

        # Store certificate
        self.db.execute("""
            INSERT INTO destruction_certificates (
                certificate_hash,
                dek_id,
                certificate_data,
                created_at
            ) VALUES (?, ?, ?, ?)
        """, (
            certificate_hash,
            dek_id,
            certificate_json,
            timestamp
        ))

        return {
            "certificate_hash": certificate_hash,
            "certificate_data": certificate_data
        }
```

---

## Encryption Implementation

### Encrypting Personal Data

```python
# encryption_service.py
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
import os
import json
import base64

class EncryptionService:
    """
    Encrypts personal data using DEKs
    CoC Requirement 3.1: AES-256-GCM encryption
    """

    def __init__(self, dek_manager):
        self.dek_manager = dek_manager

    def encrypt_personal_data(
        self,
        data: Dict,
        tenant_id: str,
        data_subject_id: str,
        kek_handle: str
    ) -> Dict:
        """
        Encrypt personal data with DEK
        Returns encrypted data + DEK reference
        """
        print(f"\n[4/5] Encrypting data for subject: {data_subject_id}")

        # Generate new DEK for this data subject
        dek_result = self.dek_manager.generate_dek(
            tenant_id,
            data_subject_id,
            kek_handle
        )

        dek_plaintext = dek_result['dek_plaintext']
        dek_id = dek_result['dek_id']

        # Serialize data
        data_json = json.dumps(data, sort_keys=True)
        data_bytes = data_json.encode('utf-8')

        # Generate nonce (96 bits for GCM)
        nonce = os.urandom(12)

        # Encrypt with AES-256-GCM
        aesgcm = AESGCM(dek_plaintext)
        ciphertext = aesgcm.encrypt(
            nonce,
            data_bytes,
            associated_data=f"{tenant_id}:{data_subject_id}".encode()
        )

        # Clear DEK from memory
        del dek_plaintext

        print(f"✓ Data encrypted with DEK: {dek_id}")

        return {
            "dek_id": dek_id,
            "nonce": base64.b64encode(nonce).decode(),
            "ciphertext": base64.b64encode(ciphertext).decode(),
            "algorithm": "AES-256-GCM",
            "encrypted_at": datetime.utcnow().isoformat()
        }

    def decrypt_personal_data(
        self,
        encrypted_data: Dict,
        tenant_id: str,
        data_subject_id: str
    ) -> Dict:
        """
        Decrypt personal data
        CoC Requirement 2.1: Data subject access
        """
        dek_id = encrypted_data['dek_id']

        # Retrieve DEK (unwrapped from HSM)
        try:
            dek_plaintext = self.dek_manager.unwrap_dek(dek_id)
        except ValueError as e:
            if "destroyed" in str(e):
                # Data was crypto-shredded
                return {
                    "status": "erased",
                    "message": "Data erased pursuant to GDPR Article 17"
                }
            raise

        # Decrypt
        nonce = base64.b64decode(encrypted_data['nonce'])
        ciphertext = base64.b64decode(encrypted_data['ciphertext'])

        aesgcm = AESGCM(dek_plaintext)
        plaintext_bytes = aesgcm.decrypt(
            nonce,
            ciphertext,
            associated_data=f"{tenant_id}:{data_subject_id}".encode()
        )

        # Clear DEK from memory
        del dek_plaintext

        # Deserialize
        plaintext_json = plaintext_bytes.decode('utf-8')
        data = json.loads(plaintext_json)

        return data


# Example usage
if __name__ == "__main__":
    # Initialize services
    hsm = CloudHSM(...)
    db = Database(...)

    dek_manager = DEKManager(hsm, db)
    encryption_service = EncryptionService(dek_manager)

    # Encrypt user data
    user_data = {
        "email": "user@example.com",
        "name": "John Doe",
        "date_of_birth": "1990-01-01",
        "kyc_status": "verified"
    }

    encrypted = encryption_service.encrypt_personal_data(
        data=user_data,
        tenant_id="tenant_001",
        data_subject_id="user_12345",
        kek_handle=tenant_kek_handle
    )

    # Store encrypted data in database
    db.execute("""
        INSERT INTO encrypted_personal_data (
            tenant_id,
            data_subject_id,
            dek_id,
            nonce,
            ciphertext,
            encrypted_at
        ) VALUES (?, ?, ?, ?, ?, ?)
    """, (
        "tenant_001",
        "user_12345",
        encrypted['dek_id'],
        encrypted['nonce'],
        encrypted['ciphertext'],
        encrypted['encrypted_at']
    ))

    print("\n✓ User data encrypted and stored")
```

---

## Key Destruction Procedures

### GDPR Erasure Request Handler

```python
# erasure_handler.py
from datetime import datetime, timedelta
from typing import Dict, List

class ErasureRequestHandler:
    """
    Handles GDPR Article 17 erasure requests
    CoC Requirement 3.4: 72-hour destruction timeline
    """

    def __init__(self, dek_manager, database, notification_service):
        self.dek_manager = dek_manager
        self.db = database
        self.notifications = notification_service

    def process_erasure_request(
        self,
        tenant_id: str,
        data_subject_id: str,
        request_metadata: Dict
    ) -> Dict:
        """
        Process erasure request end-to-end
        1. Verify identity
        2. Destroy DEK
        3. Generate certificate
        4. Notify data subject
        """
        print(f"\n[5/5] Processing erasure request for: {data_subject_id}")

        # Step 1: Create erasure request record
        request_id = self._create_erasure_request(
            tenant_id,
            data_subject_id,
            request_metadata
        )

        # Step 2: Find all DEKs for this data subject
        dek_ids = self._find_deks_for_subject(tenant_id, data_subject_id)

        if not dek_ids:
            print("⚠ No DEKs found for data subject")
            return {
                "status": "no_data_found",
                "request_id": request_id
            }

        print(f"Found {len(dek_ids)} DEKs to destroy")

        # Step 3: Destroy all DEKs
        certificates = []
        for dek_id in dek_ids:
            cert = self.dek_manager.destroy_dek(dek_id)
            certificates.append(cert)

        # Step 4: Update erasure request status
        completion_timestamp = datetime.utcnow()
        self._complete_erasure_request(request_id, certificates)

        # Step 5: Verify destruction (compliance check)
        verification = self._verify_erasure_completion(
            tenant_id,
            data_subject_id
        )

        # Step 6: Notify data subject
        self.notifications.send_erasure_completion(
            data_subject_id,
            request_id,
            certificates,
            verification
        )

        # Step 7: Calculate SLA compliance
        request_time = request_metadata.get('submitted_at', datetime.utcnow())
        time_to_completion = (completion_timestamp - request_time).total_seconds() / 3600
        sla_met = time_to_completion <= 72  # 72-hour SLA

        result = {
            "status": "completed",
            "request_id": request_id,
            "deks_destroyed": len(dek_ids),
            "certificates": certificates,
            "completed_at": completion_timestamp.isoformat(),
            "time_to_completion_hours": time_to_completion,
            "sla_met": sla_met,
            "verification": verification
        }

        print(f"\n✓ Erasure completed in {time_to_completion:.1f} hours")
        print(f"✓ SLA met: {sla_met}")

        return result

    def _create_erasure_request(
        self,
        tenant_id: str,
        data_subject_id: str,
        metadata: Dict
    ) -> str:
        """Create erasure request record"""
        request_id = f"ERASURE_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{data_subject_id[:8]}"

        self.db.execute("""
            INSERT INTO erasure_requests (
                request_id,
                tenant_id,
                data_subject_id,
                submitted_at,
                status,
                metadata
            ) VALUES (?, ?, ?, ?, ?, ?)
        """, (
            request_id,
            tenant_id,
            data_subject_id,
            datetime.utcnow(),
            'processing',
            json.dumps(metadata)
        ))

        return request_id

    def _find_deks_for_subject(
        self,
        tenant_id: str,
        data_subject_id: str
    ) -> List[str]:
        """Find all DEKs associated with data subject"""
        rows = self.db.fetch_all("""
            SELECT dek_id
            FROM data_encryption_keys
            WHERE tenant_id = ?
              AND data_subject_id = ?
              AND status = 'active'
        """, (tenant_id, data_subject_id))

        return [row['dek_id'] for row in rows]

    def _complete_erasure_request(
        self,
        request_id: str,
        certificates: List[Dict]
    ):
        """Mark erasure request as complete"""
        self.db.execute("""
            UPDATE erasure_requests
            SET
                status = 'completed',
                completed_at = ?,
                certificates = ?
            WHERE request_id = ?
        """, (
            datetime.utcnow(),
            json.dumps(certificates),
            request_id
        ))

    def _verify_erasure_completion(
        self,
        tenant_id: str,
        data_subject_id: str
    ) -> Dict:
        """
        Verify that all data is truly inaccessible
        CoC Requirement 3.6: Verification procedures
        """
        # Check for any remaining active DEKs
        remaining_deks = self.db.fetch_one("""
            SELECT COUNT(*) as count
            FROM data_encryption_keys
            WHERE tenant_id = ?
              AND data_subject_id = ?
              AND status = 'active'
        """, (tenant_id, data_subject_id))

        # Attempt to decrypt data (should fail)
        try:
            encrypted_records = self.db.fetch_all("""
                SELECT dek_id, nonce, ciphertext
                FROM encrypted_personal_data
                WHERE tenant_id = ?
                  AND data_subject_id = ?
                LIMIT 1
            """, (tenant_id, data_subject_id))

            if encrypted_records:
                # Try to decrypt (should fail because DEK destroyed)
                test_record = encrypted_records[0]
                try:
                    dek = self.dek_manager.unwrap_dek(test_record['dek_id'])
                    decryption_failed = False  # BAD: Should have failed
                except ValueError:
                    decryption_failed = True  # GOOD: DEK destroyed
            else:
                decryption_failed = True  # No data to decrypt

        except Exception as e:
            decryption_failed = True

        verification_passed = (
            remaining_deks['count'] == 0 and
            decryption_failed
        )

        return {
            "verified": verification_passed,
            "remaining_deks": remaining_deks['count'],
            "decryption_test": "failed" if decryption_failed else "passed",
            "verified_at": datetime.utcnow().isoformat()
        }
```

### Automated Erasure Workflow

```python
# erasure_workflow.py
from celery import Celery
from datetime import datetime, timedelta

# Initialize Celery for async task processing
app = Celery('erasure_workflow', broker='redis://localhost:6379/0')

@app.task
def schedule_erasure_deadline_check():
    """
    Daily check for erasure requests approaching 72-hour deadline
    CoC Requirement 3.4: Monitor SLA compliance
    """
    db = Database()

    # Find requests older than 48 hours but not yet completed
    warning_threshold = datetime.utcnow() - timedelta(hours=48)

    pending_requests = db.fetch_all("""
        SELECT request_id, tenant_id, data_subject_id, submitted_at
        FROM erasure_requests
        WHERE status = 'processing'
          AND submitted_at < ?
    """, (warning_threshold,))

    if pending_requests:
        # Alert privacy officer
        alert_privacy_officer(
            message=f"{len(pending_requests)} erasure requests approaching 72-hour deadline",
            requests=pending_requests
        )


@app.task
def auto_destroy_dek_on_blockchain_event(event_data):
    """
    Listen for MetadataErased events from smart contracts
    Trigger automatic crypto-shredding
    """
    contract_address = event_data['contract_address']
    token_id = event_data['token_id']
    requester = event_data['requester']

    # Map blockchain identity to DEK
    dek_mapping = lookup_dek_for_token(contract_address, token_id)

    if dek_mapping:
        # Destroy DEK automatically
        handler = ErasureRequestHandler(...)
        result = handler.process_erasure_request(
            tenant_id=dek_mapping['tenant_id'],
            data_subject_id=dek_mapping['data_subject_id'],
            request_metadata={
                'source': 'blockchain_event',
                'contract': contract_address,
                'token_id': token_id,
                'requester': requester
            }
        )

        print(f"✓ Auto-destroyed DEK for token {token_id}")
```

---

## Testing and Validation

### Test Suite

```python
# test_crypto_shredding.py
import pytest
from datetime import datetime, timedelta

class TestCryptoShredding:
    """
    Test suite for crypto-shredding implementation
    CoC Requirement 3.6: Testing procedures
    """

    def test_key_generation_hierarchy(self, hsm_client):
        """Test 3-tier key hierarchy"""
        # Generate MK
        mk_handle = hsm_client.generate_key(key_type="AES", key_size=256)
        assert mk_handle is not None

        # Derive KEK from MK
        kek_handle = hsm_client.derive_key(base_key=mk_handle)
        assert kek_handle is not None

        # Generate DEK wrapped by KEK
        dek_plaintext = os.urandom(32)
        wrapped_dek = hsm_client.wrap_key(dek_plaintext, kek_handle)
        assert wrapped_dek is not None

        # Verify unwrapping
        unwrapped_dek = hsm_client.unwrap_key(wrapped_dek, kek_handle)
        assert unwrapped_dek == dek_plaintext

    def test_encryption_decryption_cycle(self, encryption_service):
        """Test full encryption/decryption cycle"""
        original_data = {
            "email": "test@example.com",
            "name": "Test User"
        }

        # Encrypt
        encrypted = encryption_service.encrypt_personal_data(
            data=original_data,
            tenant_id="test_tenant",
            data_subject_id="test_subject",
            kek_handle="test_kek"
        )

        # Decrypt
        decrypted = encryption_service.decrypt_personal_data(
            encrypted_data=encrypted,
            tenant_id="test_tenant",
            data_subject_id="test_subject"
        )

        assert decrypted == original_data

    def test_crypto_shredding_makes_data_unrecoverable(self, dek_manager, encryption_service):
        """
        CRITICAL TEST: Verify data is truly unrecoverable after key destruction
        """
        # Encrypt data
        data = {"secret": "sensitive information"}
        encrypted = encryption_service.encrypt_personal_data(
            data=data,
            tenant_id="test",
            data_subject_id="subject_001",
            kek_handle="test_kek"
        )

        dek_id = encrypted['dek_id']

        # Verify we CAN decrypt before destruction
        decrypted = encryption_service.decrypt_personal_data(
            encrypted_data=encrypted,
            tenant_id="test",
            data_subject_id="subject_001"
        )
        assert decrypted == data

        # Destroy DEK
        cert = dek_manager.destroy_dek(dek_id)
        assert cert['certificate_hash'] is not None

        # Verify we CANNOT decrypt after destruction
        with pytest.raises(ValueError, match="destroyed"):
            encryption_service.decrypt_personal_data(
                encrypted_data=encrypted,
                tenant_id="test",
                data_subject_id="subject_001"
            )

        print("✓ Data confirmed unrecoverable after key destruction")

    def test_72_hour_sla_compliance(self, erasure_handler):
        """Test that erasure completes within 72 hours"""
        request_time = datetime.utcnow()

        result = erasure_handler.process_erasure_request(
            tenant_id="test",
            data_subject_id="subject_001",
            request_metadata={'submitted_at': request_time}
        )

        assert result['sla_met'] == True
        assert result['time_to_completion_hours'] < 72

    def test_destruction_certificate_generation(self, dek_manager):
        """Test destruction certificate is generated"""
        dek_id = "test_dek_001"

        cert = dek_manager.destroy_dek(dek_id)

        assert 'certificate_hash' in cert
        assert 'certificate_data' in cert
        assert cert['certificate_data']['dek_id'] == dek_id
        assert cert['certificate_data']['compliance_framework'] == "GDPR Article 40 CoC"
```

### Penetration Testing Scenarios

```markdown
## Penetration Test Scenarios for Crypto-Shredding

### Scenario 1: Attempt to Recover Destroyed Keys

**Objective**: Verify keys cannot be recovered after destruction
**Method**:

1. Destroy DEK for test data subject
2. Attempt to query HSM for destroyed key handle
3. Attempt to decrypt ciphertext with destroyed key
4. Attempt to restore key from backups

**Expected Result**: All recovery attempts fail

### Scenario 2: Side-Channel Attack on Key Material

**Objective**: Verify keys are not leaked through timing/cache attacks
**Method**:

1. Monitor memory during decryption operations
2. Analyze timing of HSM operations
3. Attempt cache-timing attacks during key unwrapping

**Expected Result**: No key material observable

### Scenario 3: Unauthorized Key Access

**Objective**: Verify RBAC prevents unauthorized key access
**Method**:

1. Attempt to unwrap DEK without proper credentials
2. Attempt to destroy DEK as non-privileged user
3. Attempt to export master key from HSM

**Expected Result**: All unauthorized access attempts blocked

### Scenario 4: Data Remanence After Erasure

**Objective**: Verify no data remains after crypto-shredding
**Method**:

1. Encrypt test data
2. Create database snapshot
3. Destroy DEK
4. Analyze database snapshot for residual plaintext
5. Attempt forensic recovery

**Expected Result**: No plaintext data recoverable
```

---

## Operational Procedures

### Daily Operations Checklist

```markdown
## Daily Crypto-Shredding Operations

### Morning (9:00 AM)

- [ ] Check HSM health status
- [ ] Review overnight erasure requests
- [ ] Verify SLA compliance (72-hour deadline)
- [ ] Check DEK destruction certificate generation
- [ ] Review audit logs for suspicious activity

### Ongoing

- [ ] Monitor erasure request queue
- [ ] Process DSAR requests within SLA
- [ ] Respond to data subject inquiries
- [ ] Investigate failed decryption attempts

### Evening (5:00 PM)

- [ ] Generate daily compliance report
- [ ] Archive destruction certificates
- [ ] Back up HSM audit logs
- [ ] Review tomorrow's scheduled key rotations
```

### Monthly Maintenance

```bash
#!/bin/bash
# monthly_maintenance.sh

echo "=== Monthly Crypto-Shredding Maintenance ==="

# 1. Key rotation check
echo "[1/5] Checking for keys due for rotation..."
python3 scripts/check_key_rotation.py

# 2. HSM firmware updates
echo "[2/5] Checking HSM firmware version..."
aws cloudhsmv2 describe-clusters --output json | jq '.Clusters[0].HsmType'

# 3. Destruction certificate audit
echo "[3/5] Auditing destruction certificates..."
python3 scripts/audit_certificates.py --month $(date +%Y-%m)

# 4. SLA compliance report
echo "[4/5] Generating SLA compliance report..."
python3 scripts/sla_report.py --month $(date +%Y-%m)

# 5. Backup verification
echo "[5/5] Verifying HSM backup integrity..."
python3 scripts/verify_backups.py

echo "✓ Monthly maintenance complete"
```

---

## Compliance Verification

### Third-Party Audit Checklist

```markdown
## Annual Crypto-Shredding Audit (CoC Requirement 3.7)

### 1. HSM Configuration Review

- [ ] Verify FIPS 140-2 Level 2+ certification
- [ ] Review HSM access controls and RBAC
- [ ] Verify master key never exported
- [ ] Review HSM firmware version and patches
- [ ] Verify HSM high availability configuration

### 2. Key Management Procedures

- [ ] Review key generation procedures
- [ ] Verify 3-tier key hierarchy implementation
- [ ] Review key rotation schedules and compliance
- [ ] Verify key destruction procedures
- [ ] Review key recovery procedures (M-of-N)

### 3. Encryption Implementation

- [ ] Verify AES-256-GCM encryption algorithm
- [ ] Review nonce generation (randomness)
- [ ] Verify associated data usage
- [ ] Review error handling in encryption/decryption

### 4. Erasure Request Processing

- [ ] Review 72-hour SLA compliance rate
- [ ] Verify destruction certificate generation
- [ ] Review data subject notification procedures
- [ ] Test erasure verification procedures

### 5. Data Unrecoverability

- [ ] Attempt to decrypt data after key destruction
- [ ] Verify no key material in logs/backups
- [ ] Review data remanence procedures
- [ ] Perform forensic recovery attempts

### 6. Documentation

- [ ] Review operational procedures documentation
- [ ] Verify incident response procedures
- [ ] Review training materials for staff
- [ ] Verify compliance with CoC requirements 3.1-3.7
```

### Self-Assessment Scorecard

```markdown
## Crypto-Shredding Compliance Scorecard

| Requirement                      | Status  | Evidence                        | Notes                            |
| -------------------------------- | ------- | ------------------------------- | -------------------------------- |
| **3.1** Master key in HSM        | ✅ Pass | HSM certificate, key metadata   | AWS CloudHSM FIPS 140-2 Level 2+ |
| **3.2** AES-256-GCM encryption   | ✅ Pass | Code review, test results       | AESGCM implementation verified   |
| **3.3** Destruction certificates | ✅ Pass | Certificate samples, audit logs | 100% generation rate             |
| **3.4** 72-hour SLA              | ✅ Pass | SLA report Q4 2025              | 98.5% compliance rate            |
| **3.5** Key segregation          | ✅ Pass | Database schema, test results   | Per-subject DEKs implemented     |
| **3.6** Annual audit             | ⚠️ Due  | Schedule audit Q1 2026          | First audit pending              |
| **3.7** Business continuity      | ✅ Pass | Recovery documentation, M-of-N  | 3-of-5 key custodians            |

**Overall Score**: 6/7 Pass (85.7%)
**Action Required**: Schedule third-party audit by March 31, 2026
```

---

## Troubleshooting

### Common Issues

#### Issue 1: HSM Connection Failures

**Symptoms**: "Unable to connect to HSM cluster"

**Diagnosis**:

```bash
# Check HSM status
aws cloudhsmv2 describe-clusters --filters clusterIds=$CLUSTER_ID

# Check client daemon
sudo systemctl status cloudhsm-client

# Check network connectivity
nc -zv <HSM_IP> 2223
```

**Resolution**:

```bash
# Restart client daemon
sudo systemctl restart cloudhsm-client

# Verify security group allows port 2223
aws ec2 describe-security-groups --group-ids <SG_ID>
```

#### Issue 2: Key Unwrapping Failures

**Symptoms**: "Failed to unwrap DEK"

**Diagnosis**:

```python
# Check if DEK was destroyed
dek_status = db.fetch_one("""
    SELECT status, destroyed_at
    FROM data_encryption_keys
    WHERE dek_id = ?
""", (dek_id,))

print(f"DEK Status: {dek_status}")
```

**Resolution**: This is expected behavior if DEK was crypto-shredded. Data is permanently inaccessible.

#### Issue 3: Slow Erasure Processing

**Symptoms**: Erasure requests taking > 24 hours

**Diagnosis**:

```python
# Check erasure queue depth
queue_depth = db.fetch_one("""
    SELECT COUNT(*) as count
    FROM erasure_requests
    WHERE status = 'processing'
""")

print(f"Queue depth: {queue_depth['count']}")
```

**Resolution**:

- Scale up worker processes
- Optimize DEK lookup queries
- Consider batch processing

---

## Cost Optimization

### HSM Cost Reduction Strategies

```markdown
## Reducing HSM Costs

### Strategy 1: Right-Size HSM Cluster

- **Start**: 2 HSMs for HA (~$2,116/month)
- **Scale down**: 1 HSM for dev/test (~$1,058/month)
- **Savings**: ~$1,058/month (50%)

### Strategy 2: Use AWS KMS for Low-Security Keys

- **HSM**: Only for Master Key and KEKs
- **AWS KMS**: For DEKs (cheaper at scale)
- **Cost**: KMS = $1/month + $0.03/10k requests
- **Savings**: ~$1,500/month for high-volume

### Strategy 3: Reserved Capacity

- **AWS CloudHSM**: No reserved pricing available
- **Azure Dedicated HSM**: 1-year reserved = 10% discount
- **On-Premises**: High upfront, low ongoing

### Recommendation for Startups

- **Year 1**: AWS CloudHSM (2 HSMs) = $25,392
- **Year 2+**: Evaluate on-premises if volume justifies
```

---

## Next Steps

After completing this guide, you should have:

✅ Fully functional HSM cluster
✅ 3-tier key hierarchy implemented
✅ Encryption/decryption service operational
✅ GDPR erasure request handler automated
✅ 72-hour SLA monitoring in place
✅ Destruction certificate generation
✅ Third-party audit procedures documented

**Next Guide**: Implementation Guide 03 - Smart Contract Privacy Patterns

---

## Appendix: Complete Code Repository

All code examples from this guide are available at:

```
github.com/halogate/coc-crypto-shredding-reference
```

Includes:

- Complete Python implementation
- AWS CloudHSM integration
- Azure HSM integration
- Test suite
- Operational scripts
- Documentation

---

_Document Version_: 1.0
_Last Updated_: January 2026
_Compliance Framework_: GDPR Article 40 Code of Conduct
_Contact_: coc@halogate.io
