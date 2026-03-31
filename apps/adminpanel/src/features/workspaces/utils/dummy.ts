export const PLANS_DATA = [
  {
    pricing: {
      trial: {
        duration: 0,
        durationUnit: 'days',
      },
      paymentType: 'prepaid',
      paymentFrequency: [],
    },
    modules: [],
    status: 'public',
    planType: 'STANDARD',
    _id: '683d8a317326914bbd8e9ab7',
    name: 'development plan',
    description: "this plan is only for development and it's allow all actions",
    permissions: ['683d60d263866a7c9be501c2'],
    __v: 0,
    isActive: false,
    updatedAt: '2025-07-14T11:34:09.173Z',
  },
  {
    config: {
      modules: {
        MESSENGER: {
          limits: {
            retention: 365,
          },
        },
        EMAILS: {
          limits: {
            countQouta: 100000,
            storageQouta: 1000,
          },
        },
        SOLARIS: {
          limits: {
            tokens: 5000000,
          },
        },
        MEETINGS: {
          limits: {
            minutes: 50000,
          },
        },
        CRM: {
          limits: {
            contacts: 100000,
            projects: 10000,
          },
        },
        COMMUNICATION: {
          limits: {
            callMinutes: 50000,
            sms: 100000,
            mms: 10000,
          },
          features: {
            callRecording: true,
            internationalCalls: true,
            internationalSms: true,
            mms: true,
            calls: false,
            sms: false,
          },
        },
        VAULT: {
          limits: {
            storageQouta: 1000,
            maxFileSize: 500,
          },
        },
      },
      global: {
        limits: {
          users: 1000,
          domains: 50,
          websites: 0,
        },
      },
    },
    pricing: {
      trial: {
        duration: 0,
        durationUnit: 'days',
      },
      paymentType: 'prepaid',
      monthlyPrice: 299,
      yearlyPrice: 2990,
      billingCycle: 'monthly',
      currency: 'USD',
      paymentFrequency: [],
    },
    status: 'public',
    _id: '68655189c26880298668d663',
    name: 'Ultimate',
    description: 'Complete access to all features and maximum limits for enterprise scalability.',
    modules: ['MESSENGER', 'EMAILS', 'MEETINGS', 'CRM', 'VAULT', 'COMMUNICATION', 'SOLARIS'],
    isActive: true,
    planType: 'STANDARD',
    createdAt: '2025-07-02T15:34:33.420Z',
    updatedAt: '2025-07-14T11:34:17.539Z',
    __v: 0,
  },
  {
    config: {
      modules: {
        COMMUNICATION: {
          limits: {
            callMinutes: 5000,
            sms: 1000,
            mms: 500,
            maxSystemNumbers: 1,
          },
          features: {
            calls: true,
            callRecording: true,
            sms: true,
            mms: false,
          },
        },
        VAULT: {
          limits: {
            storageQouta: 3,
            maxFileSize: 3,
          },
        },
      },
      global: {
        limits: {
          users: 2,
          domains: 2,
          websites: 2,
        },
      },
    },
    pricing: {
      trial: {
        duration: 7,
        durationUnit: 'days',
      },
      paymentType: 'prepaid',
      paymentFrequency: [
        {
          durationUnit: 'monthly',
          price: 299,
          interval: 1,
        },
      ],
    },
    _id: '6873d0cbf8add40c8d02fb28',
    name: 'testing plan 101',
    description: 'THIS PLAN IS FOR TESTING',
    modules: ['COMMUNICATION', 'VAULT'],
    isActive: false,
    status: 'public',
    planType: 'STANDARD',
    createdAt: '2025-07-13T15:29:15.309Z',
    updatedAt: '2025-07-14T09:44:42.659Z',
    __v: 0,
  },
  {
    config: {
      modules: {
        MEETINGS: {
          limits: {
            minutes: 1400,
            attendants: 35,
          },
        },
        COMMUNICATION: {
          limits: {
            callMinutes: 5000,
            sms: 1000,
            mms: 500,
            maxSystemNumbers: 1,
          },
          features: {
            calls: true,
            callRecording: true,
            sms: true,
            mms: true,
          },
        },
      },
      global: {
        limits: {
          users: 20,
          domains: 3,
          websites: 3,
        },
      },
    },
    pricing: {
      trial: {
        duration: 7,
        durationUnit: 'days',
      },
      paymentType: 'prepaid',
      paymentFrequency: [
        {
          durationUnit: 'monthly',
          price: 100,
          interval: 1,
        },
      ],
    },
    _id: '687448928c775af89fb99fa7',
    name: 'testing plan 103',
    description: 'this plan is for testing',
    modules: ['COMMUNICATION', 'MEETINGS'],
    isActive: true,
    status: 'public',
    planType: 'STANDARD',
    createdAt: '2025-07-14T00:00:18.037Z',
    updatedAt: '2025-07-14T00:00:18.037Z',
    __v: 0,
  },
  {
    config: {
      modules: {
        SOLARIS: {
          limits: {
            tokens: 3,
          },
        },
        MEETINGS: {
          limits: {
            minutes: 3,
            attendants: 3,
          },
        },
        COMMUNICATION: {
          limits: {
            callMinutes: 1000,
            sms: 1000,
            mms: 500,
            maxSystemNumbers: 4,
          },
          features: {
            calls: true,
            callRecording: true,
            sms: true,
            mms: true,
          },
        },
      },
      global: {
        limits: {
          users: 1,
          domains: 1,
          websites: 4,
        },
      },
    },
    pricing: {
      trial: {
        duration: 7,
        durationUnit: 'days',
      },
      paymentType: 'prepaid',
      paymentFrequency: [
        {
          durationUnit: 'monthly',
          price: 34,
          interval: 3,
        },
      ],
    },
    _id: '6874e28677f3483f0c93aa34',
    name: 'Zeyad',
    description: 'wild plan',
    modules: ['MEETINGS', 'SOLARIS', 'COMMUNICATION'],
    isActive: true,
    status: 'public',
    planType: 'STANDARD',
    createdAt: '2025-07-14T10:57:10.465Z',
    updatedAt: '2025-07-14T10:57:10.465Z',
    __v: 0,
  },
];
