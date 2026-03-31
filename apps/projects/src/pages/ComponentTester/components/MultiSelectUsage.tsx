import React, { useState } from 'react';
import { Card, CardBody, CardHeader, Divider, Avatar } from "@heroui/react";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { DUMMY_TAGS } from '../../../../dummy/dummyTags';
import { DUMMY_CONTACTS } from '../../../../dummy/dummyContacts';

function MultiSelectUsage() {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedTeamMembers, setSelectedTeamMembers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Convert tags to options format required by UniTextInput
  const tagOptions = DUMMY_TAGS.map(tag => ({
    value: tag.name,
    label: tag.name
  }));

  // Convert contacts to team member options
  const teamMemberOptions = DUMMY_CONTACTS.map(contact => ({
    value: contact.contacts.email,
    label: `${contact.name.first} ${contact.name.last}`
  }));

  const handleTagChange = (e: { target: { value: string | string[] } }) => {
    try {
      const newValue = Array.isArray(e.target.value) ? e.target.value : [];
      setSelectedTags(newValue);
      setError(null);
    } catch (err) {
      setError('Failed to update tags');
      console.error('Tag selection error:', err);
    }
  };

  const handleTeamMemberChange = (e: { target: { value: string | string[] } }) => {
    try {
      const newValue = Array.isArray(e.target.value) ? e.target.value : [];
      setSelectedTeamMembers(newValue);
      setError(null);
    } catch (err) {
      setError('Failed to update team members');
      console.error('Team member selection error:', err);
    }
  };

  const handleRemoveTeamMember = (memberIdToRemove: string) => {
    setSelectedTeamMembers(prev => prev.filter(id => id !== memberIdToRemove));
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setSelectedTags(prev => prev.filter(tag => tag !== tagToRemove));
  };

  const simulateAsyncOperation = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // console.log('Selected Tags:', selectedTags);
      // console.log('Selected Team Members:', selectedTeamMembers);
    } catch (err) {
      setError('Operation failed');
      console.error('Async operation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 p-4">
      {error && (
        <div className="text-danger mb-4 p-2 rounded bg-danger-50">
          {error}
        </div>
      )}

      {/* Tags Selection */}
      <Card>
        <CardHeader className="font-bold">Tags Selection</CardHeader>
        <Divider />
        <CardBody className="space-y-4">
          <UniTextInput
            type="select"
            label="Choose Tags"
            options={tagOptions}
            multiple={true}
            value={selectedTags}
            onChange={handleTagChange}
            placeholder="Select tags"
            helperText="Select one or more tags"
            isRequired
            isDisabled={isLoading}
          />
          <div className="flex flex-wrap gap-2">
            {selectedTags.map((tagName) => {
              const tag = DUMMY_TAGS.find(t => t.name === tagName);
              return tag && (
                <div
                  key={tag.name}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm"
                  style={{
                    backgroundColor: tag.bgColor,
                    color: tag.color
                  }}
                >
                  {tag.name}
                  <button
                    onClick={() => handleRemoveTag(tag.name)}
                    className="ml-1 hover:opacity-80 focus:outline-none"
                    disabled={isLoading}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>

      {/* Team Members Selection */}
      <Card>
        <CardHeader className="font-bold">Team Members Selection</CardHeader>
        <Divider />
        <CardBody className="space-y-4">
          <UniTextInput
            type="select"
            label="Team Members"
            options={teamMemberOptions}
            multiple={true}
            value={selectedTeamMembers}
            onChange={handleTeamMemberChange}
            placeholder="Select team members"
            helperText="Select one or more team members"
            isRequired
            isDisabled={isLoading}
          />
          <div className="flex flex-wrap gap-2 items-center">
            {selectedTeamMembers.map((memberId) => {
              const member = teamMemberOptions.find(m => m.value === memberId);
              const contact = DUMMY_CONTACTS.find(c => c.contacts.email === memberId);

              return member && contact && (
                <div
                  key={memberId}
                  className="inline-flex items-center bg-default-100 rounded-full pr-2"
                >
                  <Avatar
                    name={contact.name.first.slice(0, 1)}
                    size="sm"
                    className="w-6 h-6"
                  />
                  <span className="mx-2 text-sm">
                    {contact.name.first}
                  </span>
                  <button
                    onClick={() => handleRemoveTeamMember(memberId)}
                    className="hover:opacity-80 focus:outline-none text-lg leading-none"
                    disabled={isLoading}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader className="font-bold">Selection Preview</CardHeader>
        <Divider />
        <CardBody className="space-y-4">
          <pre className="text-sm whitespace-pre-wrap">
            {JSON.stringify({
              tags: selectedTags,
              teamMembers: selectedTeamMembers
            }, null, 2)}
          </pre>
          <button
            onClick={simulateAsyncOperation}
            disabled={isLoading}
            className={`w-full py-2 px-4 rounded ${isLoading
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
          >
            {isLoading ? 'Processing...' : 'Submit Selection'}
          </button>
        </CardBody>
      </Card>
    </div>
  );
}

export default MultiSelectUsage;