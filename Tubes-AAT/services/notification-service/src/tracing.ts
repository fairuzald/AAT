import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';

const exporter = new OTLPTraceExporter({
  url: 'http://laporku-jaeger:4318/v1/traces',
});

const sdk = new NodeSDK({
  serviceName: 'notification-service',
  traceExporter: exporter,
  instrumentations: [getNodeAutoInstrumentations()],
});

export const initTracing = () => {
    sdk.start();
    console.log('Tracing initialized');

    process.on('SIGTERM', () => {
      sdk.shutdown()
        .then(() => console.log('Tracing terminated'))
        .catch((error) => console.log('Error terminating tracing', error))
        .finally(() => process.exit(0));
    });
};
