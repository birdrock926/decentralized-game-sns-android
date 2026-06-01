"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Loading from "@/components/ui/Loading";
import { Mail, Check, Clock3 } from "lucide-react";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";

interface ContactRequest {
  id: string;
  type: string;
  subject: string;
  message: string;
  status: "PENDING" | "OPEN" | "RESOLVED";
  resolution?: string | null;
  createdAt: string;
  user?: {
    id: string;
    name?: string | null;
    email?: string | null;
  } | null;
  meta?: Record<string, any> | null;
}

const statusVariant: Record<ContactRequest["status"], "warning" | "primary" | "success"> = {
  PENDING: "warning",
  OPEN: "primary",
  RESOLVED: "success",
};

export default function AdminContactPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    } else if (session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  const { data: contacts, isLoading } = useQuery<ContactRequest[]>({
    queryKey: ["admin-contact"],
    queryFn: async () => {
      const res = await apiClient.get("/api/admin/contact");
      return res.data;
    },
    enabled: session?.user?.role === "ADMIN",
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status, resolution }: { id: string; status: ContactRequest["status"]; resolution?: string }) => {
      await apiClient.patch(`/api/admin/contact/${id}`, { status, resolution });
    },
    onSuccess: () => {
      toast.success("更新しました");
      queryClient.invalidateQueries({ queryKey: ["admin-contact"] });
    },
    onError: () => toast.error("更新に失敗しました"),
  });

  if (status === "loading" || !session || session.user.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Mail className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">問い合わせ管理</h1>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loading size="lg" />
          </div>
        ) : contacts && contacts.length > 0 ? (
          <div className="space-y-4">
            {contacts.map((c) => (
              <Card key={c.id} className="p-6">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <Badge variant={statusVariant[c.status]}>{c.status}</Badge>
                    <Badge variant="secondary">{c.type}</Badge>
                    <p className="text-sm text-gray-400">
                      {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true, locale: ja })}
                    </p>
                  </div>
                  <h3 className="text-lg font-bold">{c.subject}</h3>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{c.message}</p>

                  <div className="text-sm text-gray-400">
                    送信者: {c.user?.name || "(no name)"} {c.user?.email ? `(${c.user.email})` : ""}
                  </div>
                  {c.meta && (
                    <div className="text-xs text-gray-500 bg-dark-900/60 border border-dark-700 rounded p-3">
                      {Object.entries(c.meta).map(([k, v]) => (
                        <div key={k}>{k}: {String(v)}</div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    {c.status !== "OPEN" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<Clock3 size={16} />}
                        onClick={() => updateStatus.mutate({ id: c.id, status: "OPEN" })}
                      >
                        OPENにする
                      </Button>
                    )}
                    {c.status !== "RESOLVED" && (
                      <Button
                        size="sm"
                        variant="primary"
                        leftIcon={<Check size={16} />}
                        onClick={() => updateStatus.mutate({ id: c.id, status: "RESOLVED", resolution: "対応完了" })}
                      >
                        対応完了
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <p className="text-gray-400">問い合わせはまだありません</p>
          </Card>
        )}
      </div>
    </div>
  );
}