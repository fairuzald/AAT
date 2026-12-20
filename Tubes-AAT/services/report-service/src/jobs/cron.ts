import { CronJob } from 'cron';
import { ReportService } from '../modules/reports/reports.service';

export const startCronJobs = () => {
  const reportService = new ReportService();

  // Run every hour
  // Cron pattern: 0 * * * * (Every hour at minute 0)
  const job = new CronJob('0 * * * *', async () => {
    console.log('Running auto-escalation job...');
    try {
      await reportService.autoEscalate();
      console.log('Auto-escalation job completed.');
    } catch (error) {
      console.error('Error in auto-escalation job:', error);
    }
  });

  job.start();
  console.log('Cron jobs started: Auto-escalation enabled (Hourly check).');
};
