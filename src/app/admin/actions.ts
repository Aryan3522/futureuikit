"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { permissions, requireOwner } from "@/lib/premium/staff";
import { premiumAdmin } from "@/lib/premium/has-access";
import { uuid } from "@/lib/premium/manual";

export async function setTeamRole(form: FormData) {
  const owner = await requireOwner();
  const subject = String(form.get("subject") ?? "");
  const role = String(form.get("role") ?? "");
  const expected = String(form.get("previous") ?? "");
  if (owner.id !== form.get("actor") || owner.id === subject || !uuid.test(subject) ||
      (role !== "remove" && !Object.hasOwn(permissions,role)) ||
      (expected && !Object.hasOwn(permissions,expected)) || form.get("confirm") !== "yes") {
    redirect("/admin?result=invalid");
  }
  const { error } = await premiumAdmin().rpc("change_site_role", {
    p_actor: owner.id, p_subject: subject, p_expected: expected || null, p_role: role,
  });
  if (error) redirect("/admin?result=conflict");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/dashboard");
  redirect("/admin?result=saved");
}

export async function changeAccess(form: FormData) {
  const actor = await requireOwner();
  const subject = String(form.get("subject") ?? "");
  const operation = String(form.get("operation") ?? "");
  const target = String(form.get("target") ?? "");
  if (actor.id !== form.get("actor") || actor.id === subject || !uuid.test(subject) ||
      form.get("confirm") !== "yes" || !["pause","resume","grant","withdraw"].includes(operation) ||
      !target || target.length > 100) redirect("/admin?result=invalid");
  const { error } = await premiumAdmin().rpc("owner_access", {
    p_actor: actor.id, p_subject: subject, p_operation: operation, p_target: target,
  });
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  redirect("/admin?member=" + subject + "&result=" + (error ? "conflict" : "saved"));
}
