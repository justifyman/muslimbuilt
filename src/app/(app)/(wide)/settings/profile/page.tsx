import type { Metadata } from "next";
import { Suspense } from "react";
import { profileInitial } from "@/components/forms/defaults";
import { PasswordForm, ProfileForm } from "@/components/forms/profile-form";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { getOwnProfile } from "@/lib/queries/users";

export const metadata: Metadata = { title: "Edit profile" };

export default function ProfileSettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader className="mb-6" eyebrow="Settings" title="Edit profile" />
      <Suspense fallback={<FormSkeleton />}>
        <Forms />
      </Suspense>
    </div>
  );
}

async function Forms() {
  const viewer = await requireViewer("/settings/profile");
  const me = await getOwnProfile(viewer.id);
  if (!me) return null;
  return (
    <div className="grid gap-8">
      <ProfileForm initial={profileInitial(me)} />
      <PasswordForm hasPassword={me.hasPassword} />
    </div>
  );
}
