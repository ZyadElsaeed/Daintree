import app from './app';
import { env } from './config/env';

app.listen(env.PORT, () => {
  console.log(`[Daintree API] Server running on port ${env.PORT} (${env.NODE_ENV})`);
});
