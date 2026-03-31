import React, { useEffect, useState } from "react";
import { ChevronDown, Settings } from "lucide-react";
import { SMSSettingsResponse } from "../../lib/Sms";
type TimeUnit = "second" | "minute" | "hour" | null;

interface AdvancedSettingsProps {
  settings: SMSSettingsResponse | null;
  onSettingsChange: (newSettings: Partial<SMSSettingsResponse>) => void;
}

const AdvancedSettings: React.FC<AdvancedSettingsProps> = ({ settings, onSettingsChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [errors, setErrors] = useState<{
    timeUnit?: string;
    messagesPerUnit?: string;
    maxRetries?: string;
    retryInterval?: string;
  }>({});

  const [messageSendingSpeed, setMessageSendingSpeed] = useState<{
    timeUnit: TimeUnit;
    messagesPerUnit: number | null;
  }>({
    timeUnit: settings?.messageSendingSpeed?.timeUnit || null,
    messagesPerUnit: settings?.messageSendingSpeed?.messagesPerUnit
      ? Number(settings.messageSendingSpeed.messagesPerUnit)
      : null,
  });
  const [retrySettings, setRetrySettings] = useState<{
    maxRetries: number | null;
    retryInterval: number | null;
  }>({
    maxRetries: settings?.retrySettings?.maxRetries
      ? Number(settings.retrySettings.maxRetries)
      : null,
    retryInterval: settings?.retrySettings?.retryInterval
      ? Number(settings.retrySettings.retryInterval)
      : null,
  });

  useEffect(() => {
    if (settings) {
      // Only update if the new values are different to avoid unnecessary state updates
      if (
        settings.messageSendingSpeed?.timeUnit !==
        messageSendingSpeed.timeUnit ||
        settings.messageSendingSpeed?.messagesPerUnit !==
        messageSendingSpeed.messagesPerUnit
      ) {
        setMessageSendingSpeed({
          timeUnit:
            settings.messageSendingSpeed?.timeUnit ||
            messageSendingSpeed.timeUnit,
          messagesPerUnit:
            settings.messageSendingSpeed?.messagesPerUnit ||
            messageSendingSpeed.messagesPerUnit,
        });
      }

      if (
        settings.retrySettings?.maxRetries !== retrySettings.maxRetries ||
        settings.retrySettings?.retryInterval !== retrySettings.retryInterval
      ) {
        setRetrySettings({
          maxRetries:
            settings.retrySettings?.maxRetries || retrySettings.maxRetries,
          retryInterval:
            settings.retrySettings?.retryInterval ||
            retrySettings.retryInterval,
        });
      }
    }
  }, [settings]);

  // Handle validation for messagesPerUnit based on timeUnit
  const getMaxMessagesPerUnit = (unit: "second" | "minute" | "hour" | null) => {
    switch (unit) {
      case "second":
        return 1;
      case "minute":
        return 60;
      case "hour":
        return 3600;
      default:
        return 0;
    }
  };

  const validateSettings = (settingsToValidate: {
    messageSendingSpeed: {
      timeUnit: string | null;
      messagesPerUnit: number | null;
    };
    retrySettings: {
      maxRetries: number | null;
      retryInterval: number | null;
    };
  }) => {
    const newErrors: {
      timeUnit?: string;
      messagesPerUnit?: string;
      maxRetries?: string;
      retryInterval?: string;
    } = {};
    const { messageSendingSpeed, retrySettings } = settingsToValidate;

    if (!messageSendingSpeed.timeUnit) {
      newErrors.timeUnit = "Time unit is required";
    }
    if (!messageSendingSpeed.messagesPerUnit) {
      newErrors.messagesPerUnit = "Messages per unit is required";
    }
    if (!retrySettings.maxRetries) {
      newErrors.maxRetries = "Max retries is required";
    }
    if (!retrySettings.retryInterval) {
      newErrors.retryInterval = "Retry interval is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSpeedChange = (
    field: "timeUnit" | "messagesPerUnit",
    value: string | number
  ) => {
    const newSpeed = { ...messageSendingSpeed };

    if (field === "timeUnit") {
      const timeUnit = typeof value === 'string' && ['second', 'minute', 'hour'].includes(value)
        ? value as TimeUnit
        : null;
      // If the new value is the same as current, don't proceed
      if (timeUnit === messageSendingSpeed.timeUnit) return;

      newSpeed.timeUnit = timeUnit;
      const maxMessages = getMaxMessagesPerUnit(timeUnit);
      if (newSpeed.messagesPerUnit !== null && maxMessages && newSpeed.messagesPerUnit > maxMessages) {
        newSpeed.messagesPerUnit = maxMessages;
      }
    } else if (field === "messagesPerUnit") {
      const messagesPerUnit = typeof value === 'number' ? value : Number(value);
      // If the new value is the same as current, don't proceed
      if (messagesPerUnit === messageSendingSpeed.messagesPerUnit) return;

      let sanitizedValue = Math.max(1, messagesPerUnit || 0);
      const maxMessages = getMaxMessagesPerUnit(newSpeed.timeUnit);
      if (maxMessages) {
        sanitizedValue = Math.min(sanitizedValue, maxMessages);
      }
      newSpeed.messagesPerUnit = sanitizedValue;

      // If the sanitized value is the same as current, don't proceed
      if (sanitizedValue === messageSendingSpeed.messagesPerUnit) return;
    }

    // Check if the new speed settings are actually different from current settings
    if (
      newSpeed.timeUnit === messageSendingSpeed.timeUnit &&
      newSpeed.messagesPerUnit === messageSendingSpeed.messagesPerUnit
    ) {
      return;
    }

    setMessageSendingSpeed(newSpeed);

    const isValid = validateSettings({
      messageSendingSpeed: newSpeed,
      retrySettings,
    });

    if (isValid) {
      void Promise.resolve(onSettingsChange({
        messageSendingSpeed: newSpeed,
        retrySettings,
      })).catch((error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes("Rate exceeds Twilio limits")) {
          setErrors((prev) => ({
            ...prev,
            messagesPerUnit:
              "Rate exceeds Twilio limits for the selected time unit",
          }));
        }
      });
    }
  };

  const handleRetryChange = (
    field: "maxRetries" | "retryInterval",
    value: string | number
  ) => {
    const newRetrySettings = { ...retrySettings };
    let validatedValue = typeof value === 'string' ? parseInt(value) : value;

    if (field === "maxRetries") {
      validatedValue = Math.min(Math.max(validatedValue || 1, 1), 10);
      // If the new value is the same as current, don't proceed
      if (validatedValue === retrySettings.maxRetries) return;
      newRetrySettings.maxRetries = validatedValue;
    } else if (field === "retryInterval") {
      validatedValue = Math.min(Math.max(validatedValue || 30, 30), 3600);
      // If the new value is the same as current, don't proceed
      if (validatedValue === retrySettings.retryInterval) return;
      newRetrySettings.retryInterval = validatedValue;
    }

    // Check if the new retry settings are actually different from current settings
    if (
      newRetrySettings.maxRetries === retrySettings.maxRetries &&
      newRetrySettings.retryInterval === retrySettings.retryInterval
    ) {
      return;
    }

    setRetrySettings(newRetrySettings);

    const isValid = validateSettings({
      messageSendingSpeed,
      retrySettings: newRetrySettings,
    });

    if (isValid) {
      onSettingsChange({
        messageSendingSpeed,
        retrySettings: newRetrySettings,
      });
    }
  };

  return (
    <div
      className="border dark:border-gray-500 rounded-lg mb-6"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Accordion Header */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="w-full p-4 flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <Settings className="w-6 h-6" />
          <span className="font-medium">Advanced Settings</span>
        </div>
        <ChevronDown
          className={`w-5 h-5 transform transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* Accordion Content */}
      {isOpen && (
        <div className="p-4 space-y-6">
          {/* Message Sending Speed Section */}
          <div>
            <h3 className="font-medium mb-1">Message sending speed</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 dark:text-gray-400">
              Limit the number of messages sent out over time. Set the speed
              that your customer support can handle to prevent crashes.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Time Unit
                </label>
                <select
                  className={`w-full border ${errors.timeUnit ? "border-red-500" : "dark:border-gray-500"} rounded-lg p-3 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900`}
                  value={messageSendingSpeed.timeUnit ?? ''}
                  onChange={(e) =>
                    handleSpeedChange("timeUnit", e.target.value)
                  }
                >
                  <option className='dark:bg-gray-800'

                    value=""
                  >
                    Select Speed Unit
                  </option>
                  <option className='dark:bg-gray-800'

                    value="second"
                  >
                    Second
                  </option>
                  <option className='dark:bg-gray-800'

                    value="minute"
                  >
                    Minute
                  </option>
                  <option className='dark:bg-gray-800'

                    value="hour"
                  >
                    Hour
                  </option>
                </select>
                {errors.timeUnit && (
                  <p className="text-red-500 text-xs mt-1">{errors.timeUnit}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Messages Per Unit
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="Type Amount"
                  className={`w-full border ${errors.messagesPerUnit ? "border-red-500" : "dark:border-gray-500"} rounded-lg p-3 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900`}
                  value={messageSendingSpeed.messagesPerUnit ?? ''}
                  onChange={(e) =>
                    handleSpeedChange(
                      "messagesPerUnit",
                      parseInt(e.target.value)
                    )
                  }
                  max={getMaxMessagesPerUnit(messageSendingSpeed.timeUnit)}
                />
                {errors.messagesPerUnit ? (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.messagesPerUnit}
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-gray-300 mt-1 dark:text-gray-400">
                    Max: {getMaxMessagesPerUnit(messageSendingSpeed.timeUnit)}{" "}
                    messages per {messageSendingSpeed.timeUnit || "unit"}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Retry Settings Section */}
          <div>
            <h3 className="font-medium mb-4">Retry Settings</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Retries Interval (seconds)
                </label>
                <input
                  type="number"
                  min="30"
                  max="3600"
                  placeholder="30-3600 seconds"
                  className={`w-full border ${errors.retryInterval ? "border-red-500" : "dark:border-gray-500"} rounded-lg p-3 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900`}
                  value={retrySettings.retryInterval ?? ''}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (!isNaN(value)) {
                      handleRetryChange("retryInterval", value);
                    }
                  }}
                />
                {errors.retryInterval ? (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.retryInterval}
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-gray-300 mt-1 dark:text-gray-400">
                    Range: 30-3600 seconds
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Max Number of Retries
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  placeholder="1-10 retries"
                  className={`w-full border ${errors.maxRetries ? "border-red-500" : "dark:border-gray-500"} rounded-lg p-3 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900`}
                  value={retrySettings.maxRetries ?? ''}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (!isNaN(value)) {
                      handleRetryChange("maxRetries", value);
                    }
                  }}
                />
                {errors.maxRetries ? (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.maxRetries}
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-gray-300 mt-1 dark:text-gray-400">
                    Range: 1-10 retries
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedSettings;
