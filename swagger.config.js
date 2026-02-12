const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'AXEL2 Mobility Platform API',
      version: '1.0.0',
      description: 'API documentation for GREEN T SARL mobility platform',
      contact: {
        name: 'API Support',
        email: 'api-support@greent.sn',
        url: 'https://docs.axel.greent.sn'
      },
      license: {
        name: 'Proprietary',
        url: 'https://greent.sn/terms'
      }
    },
    servers: [
      {
        url: 'https://api.axel.greent.sn',
        description: 'Production server'
      },
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        },
        apiKey: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key'
        }
      },
      schemas: {
        // Authentication
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'client.test@axel.sn'
            },
            password: {
              type: 'string',
              format: 'password',
              example: 'Client1234'
            }
          }
        },
        LoginResponse: {
          type: 'object',
          properties: {
            user: {
              $ref: '#/components/schemas/User'
            },
            token: {
              type: 'string',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: 'clxyz123456'
            },
            email: {
              type: 'string',
              example: 'client.test@axel.sn'
            },
            role: {
              type: 'string',
              enum: ['ADMIN', 'CLIENT', 'DRIVER'],
              example: 'CLIENT'
            },
            name: {
              type: 'string',
              example: 'John Doe'
            },
            clientId: {
              type: 'string',
              example: 'clabc123456'
            },
            driverId: {
              type: 'string',
              example: 'drabc123456'
            }
          }
        },
        
        // Rides
        RideCreateRequest: {
          type: 'object',
          required: ['pickupLat', 'pickupLng', 'pickupAddress', 'dropoffLat', 'dropoffLng', 'dropoffAddress'],
          properties: {
            pickupLat: {
              type: 'number',
              minimum: -90,
              maximum: 90,
              example: 14.6928
            },
            pickupLng: {
              type: 'number',
              minimum: -180,
              maximum: 180,
              example: -17.4467
            },
            pickupAddress: {
              type: 'string',
              minLength: 5,
              example: 'Dakar Plateau'
            },
            dropoffLat: {
              type: 'number',
              minimum: -90,
              maximum: 90,
              example: 14.7167
            },
            dropoffLng: {
              type: 'number',
              minimum: -180,
              maximum: 180,
              example: -17.4677
            },
            dropoffAddress: {
              type: 'string',
              minLength: 5,
              example: 'Ouakam'
            },
            type: {
              type: 'string',
              enum: ['VTC_AXEL', 'TAXI_JAUNE', 'INTERMODAL'],
              default: 'VTC_AXEL'
            },
            paymentMethod: {
              type: 'string',
              enum: ['WAVE', 'ORANGE_MONEY', 'MASTERCARD', 'VISA', 'CASH'],
              default: 'CASH'
            },
            estimatedDuration: {
              type: 'number',
              example: 1800
            }
          }
        },
        Ride: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: 'clxyz123456'
            },
            clientId: {
              type: 'string',
              example: 'clabc123456'
            },
            driverId: {
              type: 'string',
              example: 'drabc123456'
            },
            pickupAddress: {
              type: 'string',
              example: 'Dakar Plateau'
            },
            dropoffAddress: {
              type: 'string',
              example: 'Ouakam'
            },
            status: {
              type: 'string',
              enum: ['REQUESTED', 'ACCEPTED', 'DRIVER_ARRIVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW'],
              example: 'REQUESTED'
            },
            type: {
              type: 'string',
              example: 'VTC_AXEL'
            },
            basePrice: {
              type: 'number',
              example: 2000
            },
            finalPrice: {
              type: 'number',
              example: 2500
            },
            paymentMethod: {
              type: 'string',
              example: 'WAVE'
            },
            paymentStatus: {
              type: 'string',
              example: 'PENDING'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2026-02-12T09:20:39.727Z'
            },
            acceptedAt: {
              type: 'string',
              format: 'date-time'
            },
            startedAt: {
              type: 'string',
              format: 'date-time'
            },
            completedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        
        // Drivers
        Driver: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: 'drabc123456'
            },
            userId: {
              type: 'string',
              example: 'usrabc123456'
            },
            name: {
              type: 'string',
              example: 'Amadou Diallo'
            },
            phone: {
              type: 'string',
              example: '+221771234567'
            },
            vehicleType: {
              type: 'string',
              enum: ['VTC_AXEL', 'TAXI_JAUNE'],
              example: 'VTC_AXEL'
            },
            licensePlate: {
              type: 'string',
              example: 'DK-1234-AB'
            },
            status: {
              type: 'string',
              enum: ['OFFLINE', 'ONLINE', 'ON_RIDE', 'BREAK'],
              example: 'ONLINE'
            },
            currentLat: {
              type: 'number',
              example: 14.6928
            },
            currentLng: {
              type: 'number',
              example: -17.4467
            },
            rating: {
              type: 'number',
              minimum: 0,
              maximum: 5,
              example: 4.8
            },
            totalRides: {
              type: 'number',
              example: 150
            },
            earnings: {
              type: 'number',
              example: 1250000
            }
          }
        },
        
        // Payments
        PaymentRequest: {
          type: 'object',
          required: ['rideId', 'method', 'amount'],
          properties: {
            rideId: {
              type: 'string',
              example: 'clxyz123456'
            },
            method: {
              type: 'string',
              enum: ['WAVE', 'ORANGE_MONEY', 'MASTERCARD', 'VISA', 'CASH'],
              example: 'WAVE'
            },
            amount: {
              type: 'number',
              minimum: 100,
              example: 2500
            },
            clientPhone: {
              type: 'string',
              example: '+221771234567'
            },
            cardToken: {
              type: 'string',
              example: 'tok_visa_123456'
            }
          }
        },
        PaymentResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            payment: {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                  example: 'pay_123456'
                },
                status: {
                  type: 'string',
                  enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED', 'CANCELLED'],
                  example: 'COMPLETED'
                },
                transactionId: {
                  type: 'string',
                  example: 'wave_789012'
                },
                amount: {
                  type: 'number',
                  example: 2500
                },
                fee: {
                  type: 'number',
                  example: 25
                },
                netAmount: {
                  type: 'number',
                  example: 2475
                }
              }
            },
            error: {
              type: 'string'
            }
          }
        },
        
        // Error responses
        ErrorResponse: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              example: 'Unauthorized'
            },
            code: {
              type: 'string',
              example: 'AUTH_001'
            },
            message: {
              type: 'string',
              example: 'Token JWT invalide'
            },
            details: {
              type: 'object'
            }
          }
        },
        ValidationError: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              example: 'Données invalides'
            },
            details: {
              type: 'object',
              properties: {
                fieldErrors: {
                  type: 'object'
                },
                formErrors: {
                  type: 'array',
                  items: {
                    type: 'string'
                  }
                }
              }
            }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Authentication required',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse'
              },
              example: {
                error: 'Unauthorized',
                code: 'AUTH_001',
                message: 'Token JWT invalide'
              }
            }
          }
        },
        ForbiddenError: {
          description: 'Insufficient permissions',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse'
              },
              example: {
                error: 'Forbidden',
                code: 'AUTH_003',
                message: 'Rôle insuffisant'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse'
              },
              example: {
                error: 'Not Found',
                code: 'BIZ_001',
                message: 'Course non trouvée'
              }
            }
          }
        },
        ValidationError: {
          description: 'Invalid input data',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ValidationError'
              },
              example: {
                error: 'Données invalides',
                details: {
                  fieldErrors: {
                    pickupAddress: ['Adresse de départ requise'],
                    dropoffAddress: ['Adresse d\'arrivée requise']
                  },
                  formErrors: []
                }
              }
            }
          }
        }
      },
      parameters: {
        pageParam: {
          name: 'page',
          in: 'query',
          description: 'Page number',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            default: 1
          }
        },
        limitParam: {
          name: 'limit',
          in: 'query',
          description: 'Items per page',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 50
          }
        },
        rideIdParam: {
          name: 'id',
          in: 'path',
          description: 'Ride ID',
          required: true,
          schema: {
            type: 'string'
          }
        },
        driverIdParam: {
          name: 'id',
          in: 'path',
          description: 'Driver ID',
          required: true,
          schema: {
            type: 'string'
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and registration'
      },
      {
        name: 'Rides',
        description: 'Ride management operations'
      },
      {
        name: 'Drivers',
        description: 'Driver management operations'
      },
      {
        name: 'Clients',
        description: 'Client management operations'
      },
      {
        name: 'Payments',
        description: 'Payment processing operations'
      },
      {
        name: 'Administration',
        description: 'Admin dashboard and system management'
      },
      {
        name: 'AI Agents',
        description: 'AI-powered optimization agents'
      },
      {
        name: 'Monitoring',
        description: 'System health and metrics'
      }
    ]
  },
  apis: [
    './src/app/api/**/*.ts',
    './src/app/api/**/*.js'
  ]
};

module.exports = options;
