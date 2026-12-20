import amqp from 'amqplib';
import { Client } from 'pg';
import { v4 as uuidv4 } from 'uuid';

async function verifyIntegration() {
  console.log('Starting Notification Service Integration Verification...');

  // Configuration (Host-based)
  const RABBITMQ_URL = 'amqp://REDACTED@127.0.0.1:5672';
  // Note: Port 5436 is the exposed port for notification-db in docker-compose
  const DB_CONFIG = {
    connectionString: 'postgresql://REDACTED@localhost:5436/notification_db',
  };

  const userId = uuidv4();
  const reportId = uuidv4();
  const title = `Test Report ${Date.now()}`;

  // 1. Connect to RabbitMQ and Publish Event
  console.log('1. Publishing event to RabbitMQ...');
  try {
    const conn = await amqp.connect(RABBITMQ_URL);
    const channel = await conn.createChannel();
    const exchange = 'report_events';

    await channel.assertExchange(exchange, 'topic', { durable: true });

    const event = {
      id: reportId,
      userId,
      title,
      status: 'SUBMITTED',
      createdAt: new Date().toISOString()
    };

    channel.publish(exchange, 'report.created', Buffer.from(JSON.stringify(event)));
    console.log('   Event published:', event);

    await channel.close();
    await conn.close();
  } catch (error) {
    console.error('   Failed to publish to RabbitMQ:', error);
    process.exit(1);
  }

  // 2. Wait for Consumer to Process
  console.log('2. Waiting for consumer to process (5s)...');
  await new Promise(resolve => setTimeout(resolve, 5000));

  // 3. Verify in Database
  console.log('3. Verifying database entry...');
  const client = new Client(DB_CONFIG);
  try {
    await client.connect();

    const res = await client.query('SELECT * FROM notifications WHERE user_id = $1', [userId]);

    if (res.rows.length > 0) {
      const notification = res.rows[0];
      console.log('   SUCCESS: Notification found!');
      console.log('   ID:', notification.id);
      console.log('   Title:', notification.title);
      console.log('   Message:', notification.message);

      if (notification.title === 'Report Submitted' && notification.report_id === reportId) {
          console.log('   Verification PASSED: Data matches expected event.');
      } else {
          console.error('   Verification FAILED: Data mismatch.');
          console.log('Expected Report ID:', reportId);
          console.log('Actual Report ID:', notification.report_id);
          process.exit(1);
      }
    } else {
      console.error('   Verification FAILED: No notification found for user', userId);
      process.exit(1);
    }
  } catch (error) {
    console.error('   Database verification failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

verifyIntegration();
