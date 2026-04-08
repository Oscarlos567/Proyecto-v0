"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2, Link2, ExternalLink, X, Check } from "lucide-react"

export interface AbsurdLink {
  id: string
  title: string
  url: string
  description: string
}

interface SettingsViewProps {
  links: AbsurdLink[]
  onLinksChange: (links: AbsurdLink[]) => void
}

export function SettingsView({ links, onLinksChange }: SettingsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [formData, setFormData] = useState({ title: "", url: "", description: "" })

  const handleAdd = () => {
    setIsAdding(true)
    setFormData({ title: "", url: "", description: "" })
  }

  const handleEdit = (link: AbsurdLink) => {
    setEditingId(link.id)
    setFormData({ title: link.title, url: link.url, description: link.description })
  }

  const handleSave = () => {
    if (!formData.title || !formData.url) return

    if (isAdding) {
      const newLink: AbsurdLink = {
        id: Date.now().toString(),
        ...formData
      }
      onLinksChange([...links, newLink])
      setIsAdding(false)
    } else if (editingId) {
      onLinksChange(
        links.map((link) =>
          link.id === editingId ? { ...link, ...formData } : link
        )
      )
      setEditingId(null)
    }
    setFormData({ title: "", url: "", description: "" })
  }

  const handleCancel = () => {
    setIsAdding(false)
    setEditingId(null)
    setFormData({ title: "", url: "", description: "" })
  }

  const handleDelete = (id: string) => {
    onLinksChange(links.filter((link) => link.id !== id))
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-background p-5 neu-raised">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl neu-inset">
            <Link2 className="h-7 w-7 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Absurd Links</h2>
            <p className="text-sm text-muted-foreground">
              Manage external links for indoor missions
            </p>
          </div>
        </div>
      </div>

      {/* Add New Link Form */}
      {(isAdding || editingId) && (
        <div className="rounded-2xl bg-background p-5 neu-raised space-y-4">
          <h3 className="font-semibold text-foreground">
            {isAdding ? "Add New Link" : "Edit Link"}
          </h3>
          <div className="space-y-3">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Random Wikipedia"
                className="w-full rounded-xl bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground neu-inset outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">URL</label>
              <input
                type="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-xl bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground neu-inset outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="What makes this absurd?"
                className="w-full rounded-xl bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground neu-inset outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleSave}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-medium text-primary-foreground neu-btn"
            >
              <Check className="h-4 w-4" />
              Save
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center justify-center gap-2 rounded-xl bg-background px-4 py-3 font-medium text-muted-foreground neu-btn"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Links List */}
      <div className="rounded-2xl bg-background p-5 neu-raised">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground">
            Saved Links ({links.length})
          </h3>
          {!isAdding && !editingId && (
            <button
              onClick={handleAdd}
              className="flex items-center gap-1 text-sm text-primary font-medium"
            >
              <Plus className="h-4 w-4" />
              Add Link
            </button>
          )}
        </div>

        {links.length === 0 ? (
          <div className="text-center py-8">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl neu-inset">
              <Link2 className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">No links added yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Add absurd links for indoor missions
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {links.map((link) => (
              <div
                key={link.id}
                className="flex items-start gap-3 rounded-xl bg-background p-4 neu-flat"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg neu-inset shrink-0">
                  <ExternalLink className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground truncate">{link.title}</h4>
                  <p className="text-xs text-muted-foreground truncate">{link.url}</p>
                  {link.description && (
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                      {link.description}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleEdit(link)}
                    className="p-2 rounded-lg neu-btn text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(link.id)}
                    className="p-2 rounded-lg neu-btn text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="rounded-2xl bg-background p-5 neu-raised">
        <h3 className="font-semibold text-foreground mb-3">Tips for Absurd Links</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="text-primary">1.</span>
            Random Wikipedia article generators work great
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">2.</span>
            Weird internet corners add to the fun
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">3.</span>
            Educational sites can be surprisingly absurd
          </li>
        </ul>
      </div>
    </div>
  )
}
