import React, { useEffect, useState } from 'react';
import { projectApi, collabApi } from '../../services/api';
import { Badge, Button, Card, Input } from '../ui';
import { Shield, Trash2, Users, Share2, Copy, Check, Save, Settings } from 'lucide-react';
import { useProjects } from '../../context/ProjectContext';

function formatJoined(iso) {
  if (!iso) return '';
  const date = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function roleLabel(role, permission) {
  if (role === 'owner') return 'Owner';
  if (permission === 'edit' || role === 'collaborator') return 'Collaborator';
  return 'Viewer';
}

export function ProjectSettings({ project, isOwner }) {
  const { updateProject } = useProjects();
  const [owner, setOwner] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  // Project details editing
  const [title, setTitle] = useState(project?.title || '');
  const [description, setDescription] = useState(project?.description || '');
  const [status, setStatus] = useState(project?.status || 'brainstorming');
  const [savingDetails, setSavingDetails] = useState(false);
  const [detailsSaved, setDetailsSaved] = useState(false);

  // Share link state
  const [invitePermission, setInvitePermission] = useState('edit');
  const [shareLink, setShareLink] = useState('');
  const [generatingLink, setGeneratingLink] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadMembers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await projectApi.getMembers(project.id);
      setOwner(res.data.owner);
      setMembers(res.data.members || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load members.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (project?.id) {
      setTitle(project.title || '');
      setDescription(project.description || '');
      setStatus(project.status || 'brainstorming');
      loadMembers();
    }
  }, [project?.id]);

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (!isOwner) return;
    setSavingDetails(true);
    try {
      await updateProject(project.id, { title, description, status });
      setDetailsSaved(true);
      setTimeout(() => setDetailsSaved(false), 2500);
    } catch (err) {
      window.alert(err.response?.data?.error || err.message || 'Failed to update project details.');
    } finally {
      setSavingDetails(false);
    }
  };

  const handleGenerateLink = async (perm = invitePermission) => {
    setGeneratingLink(true);
    try {
      const res = await collabApi.createShareLink({
        resource_type: 'project',
        resource_id: project.id,
        permission: perm
      });
      const url = `${window.location.origin}/#share=${res.data.share_token}`;
      setShareLink(url);
    } catch (err) {
      window.alert(err.response?.data?.error || err.message || 'Failed to generate invite link.');
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleCopy = () => {
    if (!shareLink) return;
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePermission = async (userId, permission) => {
    setBusyId(userId);
    try {
      await projectApi.updateMember(project.id, userId, { permission });
      await loadMembers();
    } catch (err) {
      window.alert(err.response?.data?.error || err.message || 'Could not update access.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (userId, username) => {
    if (!window.confirm(`Remove ${username || 'this member'} from the project?`)) return;
    setBusyId(userId);
    try {
      await projectApi.removeMember(project.id, userId);
      await loadMembers();
    } catch (err) {
      window.alert(err.response?.data?.error || err.message || 'Could not remove member.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400 font-semibold mb-1">
            Workspace
          </div>
          <h2 className="text-xl font-black text-stone-900 dark:text-stone-50">Project Settings</h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            Manage project details, generate invite links, and control collaborator permissions.
          </p>
        </div>

        {/* Project Details (Owner Editable) */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold">General Details</h3>
          </div>

          <form onSubmit={handleSaveDetails} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Project Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={!isOwner || savingDetails}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Description / Notes
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={!isOwner || savingDetails}
                rows={2}
                className="w-full text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 p-2.5 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
                placeholder="Optional project notes..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Phase Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={!isOwner || savingDetails}
                className="h-9 w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-xs px-2.5 text-stone-900 dark:text-stone-100"
              >
                <option value="brainstorming">Brainstorming</option>
                <option value="prototyping">Prototyping</option>
                <option value="complete">Complete</option>
              </select>
            </div>

            {isOwner && (
              <div className="pt-1 flex items-center justify-end gap-2">
                {detailsSaved && (
                  <span className="text-xs text-emerald-500 flex items-center gap-1 font-medium">
                    <Check className="w-3.5 h-3.5" /> Saved
                  </span>
                )}
                <Button variant="default" size="sm" type="submit" disabled={savingDetails} className="gap-1.5 font-semibold">
                  <Save className="w-3.5 h-3.5" /> {savingDetails ? 'Saving…' : 'Save Changes'}
                </Button>
              </div>
            )}
          </form>
        </Card>

        {/* Share & Invite Links */}
        {isOwner && (
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold">Invite Collaborators</h3>
            </div>
            <p className="text-xs text-stone-500">
              Generate an invite link. Anyone who opens the link while logged in is added as a project member.
            </p>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={invitePermission}
                  onChange={(e) => {
                    setInvitePermission(e.target.value);
                    setShareLink('');
                  }}
                  className="h-8 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 text-xs px-2.5"
                >
                  <option value="edit">Collaborator (Can chat & prototype)</option>
                  <option value="view">Viewer (Read-only)</option>
                </select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleGenerateLink(invitePermission)}
                  disabled={generatingLink}
                >
                  {generatingLink ? 'Generating…' : 'Generate Invite Link'}
                </Button>
              </div>

              {shareLink && (
                <div className="flex items-center gap-2 bg-stone-100 dark:bg-stone-900 p-2 rounded-xl border border-stone-200 dark:border-stone-800">
                  <input
                    type="text"
                    readOnly
                    value={shareLink}
                    className="bg-transparent text-xs font-mono flex-1 text-stone-800 dark:text-stone-200 outline-none select-all px-1"
                  />
                  <Button variant="default" size="xs" onClick={handleCopy} className="gap-1 font-semibold shrink-0">
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Project Members Table */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold">Project Members ({1 + members.length})</h3>
            </div>
            <Button variant="ghost" size="xs" onClick={loadMembers}>
              Refresh
            </Button>
          </div>

          {loading ? (
            <div className="text-xs text-stone-500 font-mono py-2">Loading members…</div>
          ) : error ? (
            <div className="text-xs text-rose-500 py-2">{error}</div>
          ) : (
            <div className="divide-y divide-stone-200 dark:divide-stone-800">
              {owner && (
                <div className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{owner.username}</div>
                    <div className="text-[11px] text-stone-500 truncate">{owner.email}</div>
                    <div className="text-[10px] text-stone-400 mt-0.5">
                      Created {formatJoined(owner.created_at)}
                    </div>
                  </div>
                  <Badge variant="warning" className="gap-1">
                    <Shield className="w-3 h-3" /> Owner
                  </Badge>
                </div>
              )}

              {members.length === 0 && (
                <p className="text-xs text-stone-500 py-4 text-center">
                  No other members yet. Generate an invite link above to add team members.
                </p>
              )}

              {members.map((member) => (
                <div key={member.user_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{member.username}</div>
                    <div className="text-[11px] text-stone-500 truncate">{member.email}</div>
                    <div className="text-[10px] text-stone-400 mt-0.5">
                      Joined {formatJoined(member.created_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isOwner ? (
                      <>
                        <select
                          className="h-8 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 text-xs px-2"
                          value={member.permission}
                          disabled={busyId === member.user_id}
                          onChange={(e) => handlePermission(member.user_id, e.target.value)}
                        >
                          <option value="edit">Collaborator (Can edit)</option>
                          <option value="view">Viewer (View only)</option>
                        </select>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-stone-400 hover:text-rose-500 cursor-pointer"
                          disabled={busyId === member.user_id}
                          onClick={() => handleRemove(member.user_id, member.username)}
                          title="Remove member"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </>
                    ) : (
                      <Badge variant="secondary">
                        {roleLabel(member.role, member.permission)}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
