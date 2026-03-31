import React, { useState } from 'react';
import { Card, CardBody, CardHeader, Divider, Tabs, Tab, Chip, Switch } from "@heroui/react";
import { AtSign, Image as ImageIcon, Upload, Link } from 'lucide-react';
import UniTxtEditor from '@rofodio/ui/uni-txt-editor';

// Sample user data for mentions
const sampleUsers = [
  { id: '1', name: 'John Doe', avatar: '/default-user-image.png' },
  { id: '2', name: 'Jane Smith', avatar: '/default-user-image.png' },
  { id: '3', name: 'Robert Johnson', avatar: '/default-user-image.png' },
  { id: '4', name: 'Emily Davis', avatar: '/default-user-image.png' },
  { id: '5', name: 'Michael Wilson', avatar: '/default-user-image.png' },
  { id: '6', name: 'Sarah Brown', avatar: '/default-user-image.png' },
  { id: '7', name: 'David Miller', avatar: '/default-user-image.png' },
  { id: '8', name: 'Jennifer Taylor', avatar: '/default-user-image.png' },
];

// Sample initial content
const sampleContent = `
<h2>Welcome to UniTxtEditor</h2>
<p>This is a <strong>rich text editor</strong> with support for:</p>
<ul>
  <li>Basic formatting (<strong>bold</strong>, <em>italic</em>, <u>underline</u>)</li>
  <li>Lists (bullet, numbered, tasks)</li>
  <li>Headings</li>
  <li>Links</li>
  <li>Mentions</li>
  <li>Text alignment</li>
  <li>Code formatting</li>
</ul>
<p>Try mentioning someone by typing <code>@</code> followed by a name!</p>
`;

const TextEditorUsage: React.FC = () => {
  // State for different editor contents
  const [basicContent, setBasicContent] = useState(sampleContent);
  const [customContent, setCustomContent] = useState('');
  const [readOnlyContent, setReadOnlyContent] = useState(sampleContent);

  // State for feature toggles
  const [enabledFeatures, setEnabledFeatures] = useState({
    formatting: true,
    lists: true,
    headings: true,
    links: true,
    mentions: true,
    alignment: true,
    code: true,
    emojis: true,
    images: true,
  });

  // Toggle feature handler
  const toggleFeature = (feature: keyof typeof enabledFeatures) => {
    setEnabledFeatures(prev => ({
      ...prev,
      [feature]: !prev[feature]
    }));
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Text Editor Component</h1>

      <Tabs aria-label="Text Editor Examples">
        <Tab key="basic" title="Basic Usage">
          <Card>
            <CardHeader>
              <h2 className="text-xl">Basic Text Editor</h2>
            </CardHeader>
            <Divider />
            <CardBody>
              <UniTxtEditor
                content={basicContent}
                onChange={setBasicContent}
                label="Task Description"
                placeholder="Enter task details here..."
                isRequired
                mentionSuggestions={sampleUsers}
                minHeight="200px"
              />

              <Divider className="my-4" />

              <div>
                <h3 className="text-md font-medium mb-2">HTML Output:</h3>
                <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md overflow-auto max-h-40">
                  <pre className="text-xs">{basicContent}</pre>
                </div>
              </div>
            </CardBody>
          </Card>
        </Tab>

        <Tab key="customized" title="Customized Features">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-2 w-full">
                <h2 className="text-xl">Customized Text Editor</h2>
                <p className="text-sm text-gray-500">Toggle features to customize the editor</p>

                <div className="flex flex-wrap gap-2 mt-2">
                  {Object.entries(enabledFeatures).map(([feature, enabled]) => (
                    <div key={feature} className="flex items-center gap-2">
                      <Switch
                        size="sm"
                        isSelected={enabled}
                        onValueChange={() => toggleFeature(feature as keyof typeof enabledFeatures)}
                      />
                      <span className="text-sm capitalize">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardHeader>
            <Divider />
            <CardBody>
              <UniTxtEditor
                content={customContent}
                onChange={setCustomContent}
                label="Custom Editor"
                placeholder="Try out different feature combinations..."
                mentionSuggestions={sampleUsers}
                features={enabledFeatures}
                minHeight="200px"
              />
            </CardBody>
          </Card>
        </Tab>

        <Tab key="states" title="Different States">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <h2 className="text-lg">Read-Only Mode</h2>
              </CardHeader>
              <Divider />
              <CardBody>
                <UniTxtEditor
                  content={readOnlyContent}
                  readOnly
                  label="Read-Only Content"
                />
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-lg">Error State</h2>
              </CardHeader>
              <Divider />
              <CardBody>
                <UniTxtEditor
                  label="Task Description"
                  placeholder="This field has an error..."
                  isInvalid
                  errorMessage="This field is required"
                  isRequired
                />
              </CardBody>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <h2 className="text-lg">With Helper Text</h2>
              </CardHeader>
              <Divider />
              <CardBody>
                <UniTxtEditor
                  label="Task Description"
                  placeholder="Enter task details with helper text..."
                  helperText="Add detailed information about the task to help team members understand what needs to be done."
                />
              </CardBody>
            </Card>
          </div>
        </Tab>

        <Tab key="mentions" title="Mentions Example">
          <Card>
            <CardHeader>
              <h2 className="text-xl">Mentioning Users</h2>
            </CardHeader>
            <Divider />
            <CardBody>
              <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <h3 className="text-md font-medium mb-2 text-blue-700 dark:text-blue-300">How to mention users:</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <li>Type <Chip size="sm" variant="flat">@</Chip> in the editor to trigger the mention suggestions</li>
                  <li>Click the <AtSign size={16} className="inline" /> button in the toolbar to insert a mention</li>
                  <li>Start typing after @ to filter users by name</li>
                  <li>Click on a user from the dropdown to insert the mention</li>
                </ul>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                  Available users for this demo: {sampleUsers.map(user => (
                    <Chip key={user.id} size="sm" className="mx-1">{user.name}</Chip>
                  ))}
                </p>
              </div>

              <UniTxtEditor
                placeholder="Try mentioning someone by typing @ followed by their name..."
                mentionSuggestions={sampleUsers}
                label="Team Communication"
                minHeight="200px"
              />
            </CardBody>
          </Card>
        </Tab>

        <Tab key="emojis" title="Emojis Example">
          <Card>
            <CardHeader>
              <h2 className="text-xl">Using Emojis</h2>
            </CardHeader>
            <Divider />
            <CardBody>
              <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <h3 className="text-md font-medium mb-2 text-yellow-700 dark:text-yellow-300">How to use emojis:</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <li>Click the <span className="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">😊</span> button in the toolbar to open the emoji picker</li>
                  <li>Select an emoji from the grid to insert it at the cursor position</li>
                  <li>Emojis are lightweight and won't affect performance</li>
                </ul>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                  Try adding some emojis to express emotions in your text!
                </p>
              </div>

              <UniTxtEditor
                placeholder="Try adding some emojis to your text..."
                mentionSuggestions={sampleUsers}
                label="Emoji-Enhanced Communication"
                minHeight="200px"
                content="<p>How are you feeling today? 🤔</p><p>I'm feeling great! 😄</p>"
              />
            </CardBody>
          </Card>
        </Tab>

        <Tab key="images" title="Images Example">
          <Card>
            <CardHeader>
              <h2 className="text-xl">Adding Images</h2>
            </CardHeader>
            <Divider />
            <CardBody>
              <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <h3 className="text-md font-medium mb-2 text-green-700 dark:text-green-300">How to add images:</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <li>Click the <ImageIcon size={16} className="inline" /> button in the toolbar to open the image options</li>
                  <li>Choose between two methods:
                    <ul className="list-disc pl-5 mt-1">
                      <li><Link size={14} className="inline mr-1" /> <strong>URL:</strong> Insert an image from the web by providing its URL</li>
                      <li><Upload size={14} className="inline mr-1" /> <strong>Upload:</strong> Upload an image from your device (stored as base64)</li>
                    </ul>
                  </li>
                  <li>Add an optional alt text for accessibility</li>
                  <li>Preview the image before inserting it</li>
                </ul>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                  Images are embedded directly in the HTML content, making them portable and easy to share.
                </p>
              </div>

              <UniTxtEditor
                placeholder="Try adding images to your content..."
                mentionSuggestions={sampleUsers}
                label="Image-Enhanced Content"
                minHeight="300px"
                content="<h3>Adding Images to Your Content</h3><p>You can add images from the web or upload them from your device. Images are stored directly in the content as base64 data.</p>"
              />
            </CardBody>
          </Card>
        </Tab>
      </Tabs>
    </div>
  );
};

export default TextEditorUsage;
