"use client";

import { useState, type FormEvent } from "react";
import {
  Check,
  List,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  X,
  Loader2,
} from "lucide-react";
import type { ListWithCounts } from "@/lib/types/database";
import { LIST_NAME_MAX_LENGTH, validateListName } from "@/lib/validation";
import { ThemeToggle } from "@/components/ThemeToggle";

interface SidebarProps {
  userEmail: string;
  lists: ListWithCounts[];
  activeListId: string | null;
  isOpenMobile: boolean;
  isSigningOut: boolean;
  onCloseMobile: () => void;
  onSelectList: (listId: string) => void;
  onCreateList: (name: string) => Promise<string | null>;
  onRenameList: (listId: string, name: string) => Promise<string | null>;
  onRequestDeleteList: (list: ListWithCounts) => void;
  onSignOut: () => void;
}

export function Sidebar({
  userEmail,
  lists,
  activeListId,
  isOpenMobile,
  isSigningOut,
  onCloseMobile,
  onSelectList,
  onCreateList,
  onRenameList,
  onRequestDeleteList,
  onSignOut,
}: SidebarProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);

  const [editingListId, setEditingListId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { value, error: validationError } = validateListName(newListName);
    if (validationError) {
      setCreateError(validationError);
      return;
    }

    setCreateError(null);
    setIsSubmittingCreate(true);
    const serverError = await onCreateList(value);
    setIsSubmittingCreate(false);

    if (serverError) {
      setCreateError(serverError);
      return;
    }

    setNewListName("");
    setIsCreating(false);
  }

  function startEditing(list: ListWithCounts) {
    setEditingListId(list.id);
    setEditingName(list.name);
    setEditError(null);
  }

  function cancelEditing() {
    setEditingListId(null);
    setEditingName("");
    setEditError(null);
  }

  async function handleRenameSubmit(event: FormEvent<HTMLFormElement>, listId: string) {
    event.preventDefault();
    const { value, error: validationError } = validateListName(editingName);
    if (validationError) {
      setEditError(validationError);
      return;
    }

    setEditError(null);
    setIsSubmittingEdit(true);
    const serverError = await onRenameList(listId, value);
    setIsSubmittingEdit(false);

    if (serverError) {
      setEditError(serverError);
      return;
    }

    cancelEditing();
  }

  const userInitial = userEmail.charAt(0).toUpperCase() || "U";

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-black/[0.08] bg-apple-bg text-apple-label dark:border-white/[0.08] dark:bg-[#1C1C1E] dark:text-[#F5F5F7]">
      {/* Brand header */}
      <div className="flex items-center justify-between px-4 pt-5 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-apple-blue text-white shadow-sm dark:bg-[#0A84FF]">
            <Check className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
          </div>
          <span className="text-[16px] font-semibold tracking-[-0.015em] text-apple-label dark:text-[#F5F5F7]">
            TaskFlow
          </span>
        </div>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-apple-secondary hover:bg-black/[0.06] hover:text-apple-label focus:outline-none focus:ring-2 focus:ring-apple-blue dark:text-[#98989D] dark:hover:bg-white/[0.08] dark:hover:text-[#F5F5F7] lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Lists section header */}
      <div className="px-4 pt-3 pb-1.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-apple-secondary dark:text-[#98989D]">
            My Lists
          </h2>
          <button
            type="button"
            onClick={() => {
              setIsCreating(true);
              setCreateError(null);
            }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-apple-blue transition-colors hover:bg-apple-blue/10 focus:outline-none focus:ring-2 focus:ring-apple-blue dark:text-[#0A84FF] dark:hover:bg-[#0A84FF]/15"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.25]" aria-hidden="true" />
            Add List
          </button>
        </div>

        {isCreating && (
          <form
            onSubmit={handleCreateSubmit}
            className="mt-2.5 space-y-2 rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-black/[0.06] dark:bg-[#2C2C2E] dark:ring-white/[0.08]"
          >
            <div>
              <label htmlFor="new-list-name" className="sr-only">
                New list name
              </label>
              <input
                id="new-list-name"
                type="text"
                autoFocus
                maxLength={LIST_NAME_MAX_LENGTH}
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setIsCreating(false);
                    setNewListName("");
                    setCreateError(null);
                  }
                }}
                disabled={isSubmittingCreate}
                placeholder="List name"
                className="w-full rounded-lg border border-black/[0.12] bg-apple-bg/50 px-2.5 py-1.5 text-[13px] text-apple-label placeholder:text-apple-tertiary focus:border-apple-blue focus:bg-white focus:outline-none dark:border-white/[0.12] dark:bg-[#1C1C1E] dark:text-[#F5F5F7] dark:placeholder:text-[#636366] dark:focus:border-[#0A84FF]"
              />
            </div>
            {createError && (
              <p role="alert" className="text-[11px] text-apple-red dark:text-[#FF453A]">
                {createError}
              </p>
            )}
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                disabled={isSubmittingCreate}
                onClick={() => {
                  setIsCreating(false);
                  setNewListName("");
                  setCreateError(null);
                }}
                className="rounded-md px-2.5 py-1 text-[12px] font-medium text-apple-secondary hover:bg-black/[0.05] hover:text-apple-label dark:text-[#98989D] dark:hover:bg-white/[0.08] dark:hover:text-[#F5F5F7]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingCreate}
                className="inline-flex items-center gap-1 rounded-md bg-apple-blue px-2.5 py-1 text-[12px] font-medium text-white hover:bg-apple-blue-hover disabled:opacity-60 dark:bg-[#0A84FF]"
              >
                {isSubmittingCreate && (
                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                )}
                Add
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Lists navigation */}
      <nav aria-label="Task lists" className="flex-1 overflow-y-auto px-2.5 py-1.5">
        {lists.length === 0 ? (
          <p className="px-2.5 py-4 text-[12px] text-apple-tertiary dark:text-[#636366]">
            No lists yet. Click &ldquo;Add List&rdquo; to get started.
          </p>
        ) : (
          <ul className="space-y-0.5">
            {lists.map((list) => {
              const isActive = list.id === activeListId;
              const isEditing = editingListId === list.id;

              if (isEditing) {
                return (
                  <li
                    key={list.id}
                    className="rounded-xl bg-white p-2 shadow-sm ring-1 ring-black/[0.06] dark:bg-[#2C2C2E] dark:ring-white/[0.08]"
                  >
                    <form
                      onSubmit={(e) => handleRenameSubmit(e, list.id)}
                      className="space-y-1.5"
                    >
                      <label htmlFor={`rename-list-${list.id}`} className="sr-only">
                        Rename list
                      </label>
                      <input
                        id={`rename-list-${list.id}`}
                        type="text"
                        autoFocus
                        maxLength={LIST_NAME_MAX_LENGTH}
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") cancelEditing();
                        }}
                        disabled={isSubmittingEdit}
                        className="w-full rounded-lg border border-black/[0.12] bg-white px-2.5 py-1 text-[13px] text-apple-label focus:border-apple-blue focus:outline-none dark:border-white/[0.12] dark:bg-[#1C1C1E] dark:text-[#F5F5F7] dark:focus:border-[#0A84FF]"
                      />
                      {editError && (
                        <p role="alert" className="text-[11px] text-apple-red dark:text-[#FF453A]">
                          {editError}
                        </p>
                      )}
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={cancelEditing}
                          disabled={isSubmittingEdit}
                          aria-label="Cancel rename"
                          className="rounded-md p-1 text-apple-secondary hover:bg-black/[0.05] hover:text-apple-label dark:text-[#98989D] dark:hover:bg-white/[0.08]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmittingEdit}
                          aria-label="Save list name"
                          className="rounded-md bg-apple-blue p-1 text-white hover:bg-apple-blue-hover disabled:opacity-60 dark:bg-[#0A84FF]"
                        >
                          {isSubmittingEdit ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </form>
                  </li>
                );
              }

              return (
                <li key={list.id}>
                  <div
                    className={`group flex items-center justify-between rounded-[10px] px-2.5 py-2 text-[14px] transition-colors ${
                      isActive
                        ? "bg-black/[0.07] font-medium text-apple-label dark:bg-white/[0.12] dark:text-[#F5F5F7]"
                        : "text-apple-label/90 hover:bg-black/[0.04] dark:text-[#E5E5EA] dark:hover:bg-white/[0.06]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectList(list.id);
                        onCloseMobile();
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus:outline-none"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                          isActive
                            ? "bg-apple-blue text-white dark:bg-[#0A84FF]"
                            : "bg-black/[0.08] text-apple-secondary dark:bg-white/[0.1] dark:text-[#98989D]"
                        }`}
                      >
                        <List className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="truncate">{list.name}</span>
                    </button>

                    <div className="ml-2 flex shrink-0 items-center gap-1">
                      <span
                        aria-label={`${list.open_count} open tasks`}
                        className={`px-1.5 text-[13px] font-medium tabular-nums ${
                          isActive
                            ? "text-apple-label dark:text-[#F5F5F7]"
                            : "text-apple-secondary dark:text-[#98989D]"
                        }`}
                      >
                        {list.open_count}
                      </span>

                      <button
                        type="button"
                        onClick={() => startEditing(list)}
                        aria-label={`Rename ${list.name}`}
                        className="rounded-md p-1 text-apple-secondary opacity-100 transition-opacity hover:bg-black/[0.07] hover:text-apple-label focus:opacity-100 dark:text-[#98989D] dark:hover:bg-white/[0.1] dark:hover:text-[#F5F5F7] lg:opacity-0 lg:group-hover:opacity-100"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onRequestDeleteList(list)}
                        aria-label={`Delete ${list.name}`}
                        className="rounded-md p-1 text-apple-secondary opacity-100 transition-opacity hover:bg-apple-red/10 hover:text-apple-red focus:opacity-100 dark:text-[#98989D] dark:hover:bg-[#FF453A]/15 dark:hover:text-[#FF453A] lg:opacity-0 lg:group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      {/* Account footer */}
      <div className="border-t border-black/[0.07] p-3.5 dark:border-white/[0.08]">
        <div className="mb-2.5 flex items-center gap-2.5 px-1">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/[0.08] text-[12px] font-semibold text-apple-label dark:bg-white/[0.12] dark:text-[#F5F5F7]">
            {userInitial}
          </div>
          <span
            className="truncate text-[12px] font-medium text-apple-secondary dark:text-[#98989D]"
            title={userEmail}
          >
            {userEmail}
          </span>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          disabled={isSigningOut}
          className="flex w-full items-center justify-center gap-1.5 rounded-[9px] bg-white px-3 py-1.5 text-[13px] font-medium text-apple-label shadow-sm ring-1 ring-black/[0.08] transition-colors hover:bg-black/[0.03] focus:outline-none focus:ring-2 focus:ring-apple-blue disabled:opacity-60 dark:bg-[#2C2C2E] dark:text-[#F5F5F7] dark:ring-white/[0.08] dark:hover:bg-[#3A3A3C]"
        >
          {isSigningOut ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-3.5 w-3.5 text-apple-secondary dark:text-[#98989D]" aria-hidden="true" />
          )}
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[272px] shrink-0 lg:block">{sidebarContent}</aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-sm dark:bg-black/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
