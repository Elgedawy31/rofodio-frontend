import React, { useState } from 'react';
import UniTextInput from "@rofodio/ui/uni-text-input"
import { DUMMY_TAGS } from '../../../../dummy/dummyTags';
import { DUMMY_CONTACTS } from '../../../../dummy/dummyContacts';
import { Avatar } from "@heroui/react";

function MultiSelectUsage() {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedTeamMembers, setSelectedTeamMembers] = useState<string[]>([]);

  // Convert tags to options format required by UniTextInput
  const tagOptions = DUMMY_TAGS.map(tag => ({
    value: tag.name,
    label: tag.name
  }));

  // Convert contacts to team member options
  const teamMemberOptions = DUMMY_CONTACTS.map(contact => ({
    value: contact.contacts.email,
    label: `${contact.name.first} ${contact.name.last}`,
    // @ts-ignore
    imageUrl: contact.imageUrl || '/default-avatar.png'
  }));

  const handleRemoveTeamMember = (memberIdToRemove: string) => {
    setSelectedTeamMembers(prev => prev.filter(id => id !== memberIdToRemove));
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setSelectedTags(prev => prev.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Tags Selection */}
      <div className="flex flex-col gap-2">
        <UniTextInput
          type="select"
          label="Choose Tags"
          options={tagOptions}
          multiple={true}
          value={selectedTags}
          onChange={(e) => setSelectedTags(e.target.value as string[])}
          placeholder="Select tags"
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
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Team Members Selection */}
      <div className="flex flex-col gap-2">
        <UniTextInput
          type="select"
          label="Team Members"
          options={teamMemberOptions}
          multiple={true}
          value={selectedTeamMembers}
          onChange={(e) => setSelectedTeamMembers(e.target.value as string[])}
          placeholder="Choose Manager"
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
                  // src={"https://images.unsplash.com/broken"}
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
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default MultiSelectUsage;