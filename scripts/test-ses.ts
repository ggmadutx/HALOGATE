import { awsSESService } from '../server/awsSESService';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
  const to = process.argv[2];
  if (!to) {
    console.error('Please provide a recipient email address');
    process.exit(1);
  }

  console.log(`[Test] Attempting to send email to ${to}...`);
  
  try {
    const messageId = await awsSESService.sendEmail({
      to,
      subject: 'Halogate SES Test Email',
      html: '<h1>Success!</h1><p>Email delivery is working correctly via AWS SES.</p>',
    });
    console.log(`[Test] Success! Message ID: ${messageId}`);
  } catch (error) {
    console.error('[Test] Failed:', error);
    process.exit(1);
  }
}

test();
