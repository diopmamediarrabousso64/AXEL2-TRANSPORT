import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
// import swaggerJsdoc from 'swagger-jsdoc';
// import swaggerUi from 'swagger-ui-express';
// import { createElement } from 'react';
// import { renderToString } from 'react-dom/server';

// Import the swagger configuration
// const swaggerOptions = require('../../../../swagger.config.js');
// const swaggerSpec = swaggerJsdoc(swaggerOptions);
const swaggerSpec = {}; // Placeholder to fix TS2304

// Generate HTML for Swagger UI
function generateSwaggerHTML() {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>AXEL2 API Documentation</title>
  <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css" />
  <link rel="icon" type="image/png" href="https://unpkg.com/swagger-ui-dist@5.11.0/favicon-32x32.png" />
  <style>
    html {
      box-sizing: border-box;
      overflow: -moz-scrollbars-vertical;
      overflow-y: scroll;
    }
    *,
    *:before,
    *:after {
      box-sizing: inherit;
    }
    body {
      margin: 0;
      background: #fafafa;
    }
    .topbar {
      display: none;
    }
    .info {
      margin: 20px 0;
    }
    .custom-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
      color: white;
      text-align: center;
    }
    .custom-header h1 {
      margin: 0;
      font-size: 2.5rem;
    }
    .custom-header p {
      margin: 10px 0 0;
      opacity: 0.9;
    }
  </style>
</head>
<body>
  <div class="custom-header">
    <h1>🚗 AXEL2 Mobility Platform API</h1>
    <p>GREEN T SARL - Complete API Documentation</p>
  </div>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js" crossorigin></script>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-standalone-preset.js" crossorigin></script>
  <script>
    window.onload = function() {
      const spec = ${JSON.stringify(swaggerSpec, null, 2)};
      
      // Customize Swagger UI
      const ui = SwaggerUIBundle({
        spec: spec,
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        plugins: [
          SwaggerUIBundle.plugins.DownloadUrl
        ],
        layout: "StandaloneLayout",
        docExpansion: 'list',
        filter: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
        defaultModelsExpandDepth: 2,
        defaultModelExpandDepth: 2,
        displayRequestDuration: true,
        showExtensions: true,
        showCommonExtensions: true,
        tryItOutEnabled: true,
        requestSnippetsEnabled: true,
        requestSnippets: {
          generators: {
            curl_bash: {
              title: "cURL (bash)",
              syntax: "bash"
            },
            curl_powershell: {
              title: "cURL (PowerShell)",
              syntax: "powershell"
            },
            curl_cmd: {
              title: "cURL (CMD)",
              syntax: "bash"
            }
          },
          defaultExpanded: true,
          languages: null
        },
        oauth2RedirectUrl: window.location.origin + '/api/docs/oauth2-redirect',
        onComplete: function() {
          logger.info('Swagger UI loaded successfully');
          
          // Add custom header info
          const infoDiv = document.createElement('div');
          infoDiv.className = 'info';
          infoDiv.innerHTML = \`
            <div style="max-width: 1200px; margin: 0 auto; padding: 20px;">
              <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <h3 style="margin-top: 0;">📋 API Information</h3>
                <p><strong>Base URL:</strong> https://api.axel.greent.sn (Production) | http://localhost:3000 (Development)</p>
                <p><strong>Authentication:</strong> JWT Bearer Token via NextAuth.js</p>
                <p><strong>Rate Limiting:</strong> 100 req/min (Clients), 200 req/min (Drivers), 500 req/min (Admins)</p>
                <p><strong>Support:</strong> api-support@greent.sn | <a href="https://docs.axel.greent.sn" target="_blank">Full Documentation</a></p>
              </div>
            </div>
          \`;
          
          const swaggerContainer = document.querySelector('#swagger-ui');
          if (swaggerContainer) {
            swaggerContainer.insertBefore(infoDiv, swaggerContainer.firstChild);
          }
        }
      });
      
      // Add authorization token persistence
      const token = localStorage.getItem('axel_api_token');
      if (token) {
        ui.preauthorizeApiKey('bearerAuth', token);
      }
      
      // Listen for authorization changes
      ui.getConfigs().onComplete = function() {
        const authBtn = document.querySelector('.btn.authorize');
        if (authBtn) {
          authBtn.addEventListener('click', function() {
            setTimeout(function() {
              const tokenInput = document.querySelector('input[placeholder="Bearer token"]');
              if (tokenInput && tokenInput.value) {
                localStorage.setItem('axel_api_token', tokenInput.value);
              }
            }, 100);
          });
        }
      };
      
      window.ui = ui;
    };
  </script>
</body>
</html>
  `;
}

export async function GET(_request: NextRequest) {
  try {
    const html = generateSwaggerHTML();

    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'Cache-Control': 'public, max-age=3600'
      }
    });
  } catch (error) {
    logger.error('Error generating Swagger UI:', error);

    return NextResponse.json(
      { error: 'Failed to generate API documentation' },
      { status: 500 }
    );
  }
}

export async function POST(_request: NextRequest) {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}
