import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { BadgeCheck, Clock, ShieldAlert } from 'lucide-react'
import { meApi } from '@/api/endpoints'
import { VerifiedBadge } from '@/components/Badges'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/context/auth'
import { getErrorMessage } from '@/lib/api-client'
import {
  agentVerificationSchema,
  profileSchema,
  type AgentVerificationFormValues,
  type ProfileFormValues,
} from '@/lib/schemas'

export function ProfilePage() {
  const { user, setUser } = useAuth()

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      viberPhone: user?.viberPhone ?? '',
      messengerUsername: user?.messengerUsername ?? '',
      agencyName: user?.agencyName ?? '',
    },
  })

  const verifyForm = useForm<AgentVerificationFormValues>({
    resolver: zodResolver(agentVerificationSchema),
    defaultValues: {
      agencyName: user?.agencyName ?? '',
    },
  })

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name,
        phone: user.phone,
        viberPhone: user.viberPhone ?? '',
        messengerUsername: user.messengerUsername ?? '',
        agencyName: user.agencyName ?? '',
      })
      verifyForm.reset({ agencyName: user.agencyName ?? '' })
    }
  }, [user, profileForm, verifyForm])

  const onSaveProfile = async (values: ProfileFormValues) => {
    try {
      const updated = await meApi.update({
        name: values.name.trim(),
        phone: values.phone.trim(),
        viberPhone: values.viberPhone?.trim() || null,
        messengerUsername: values.messengerUsername?.trim() || null,
        agencyName: values.agencyName?.trim() || null,
      })
      setUser(updated)
      toast.success('ပရိုဖိုင် အချက်အလက်များကို သိမ်းဆည်းပြီးပါပြီ။')
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const onRequestVerification = async (values: AgentVerificationFormValues) => {
    try {
      const updated = await meApi.requestAgentVerification({
        agencyName: values.agencyName.trim(),
      })
      setUser(updated)
      toast.success('အကျိုးဆောင် အတည်ပြုချက် တောင်းခံလွှာ ပေးပို့ပြီးပါပြီ။')
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (!user) return null

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">ပရိုဖိုင်နှင့် ဆက်သွယ်ရန် အချက်အလက်</h1>
        <p className="text-sm text-muted-foreground">
          ဝယ်သူ/ငှားသူများသည် သင့်ကြော်ငြာများမှတစ်ဆင့် ဖုန်း၊ Viber နှင့် Messenger တို့ဖြင့် ဆက်သွယ်နိုင်ပါသည်။
        </p>
      </div>

      {/* Profile Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">ဆက်သွယ်ရန် အချက်အလက်များ</CardTitle>
          <CardDescription>အကောင့်: {user.email}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...profileForm}>
            <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={profileForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>အမည်</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={profileForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ဖုန်းနံပါတ်</FormLabel>
                      <FormControl>
                        <Input placeholder="09123456789" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={profileForm.control}
                  name="viberPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Viber ဖုန်း (ထည့်လိုကထည့်ပါ)</FormLabel>
                      <FormControl>
                        <Input placeholder="09123456789" {...field} />
                      </FormControl>
                      <FormDescription>&ldquo;Viber ဖြင့် စကားပြောမည်&rdquo; ခလုတ်ကို ဖွင့်ပေးပါသည်။</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={profileForm.control}
                  name="messengerUsername"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Messenger Username (ထည့်လိုကထည့်ပါ)</FormLabel>
                      <FormControl>
                        <Input placeholder="username" {...field} />
                      </FormControl>
                      <FormDescription>m.me/username လင့်ခ်အတွက် အသုံးပြုပါသည်။</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={profileForm.control}
                name="agencyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>အကျိုးဆောင်လုပ်ငန်းအမည် (ထည့်လိုကထည့်ပါ)</FormLabel>
                    <FormControl>
                      <Input placeholder="Golden Land Real Estate" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={profileForm.formState.isSubmitting}>
                {profileForm.formState.isSubmitting ? 'သိမ်းဆည်းနေသည်...' : 'ပြောင်းလဲမှုများ သိမ်းမည်'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Agent Verification */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">အကျိုးဆောင် အတည်ပြုချက်</CardTitle>
            {user.agentVerification === 'APPROVED' && <VerifiedBadge />}
          </div>
          <CardDescription>
            အသိအမှတ်ပြု အကျိုးဆောင်များ၏ ကြော်ငြာတိုင်းတွင် ယုံကြည်စိတ်ချရသော တံဆိပ် ပြသပေးပါသည်။
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {user.agentVerification === 'APPROVED' && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
              <BadgeCheck className="size-5 shrink-0" />
              <span>
                သင့်အကောင့်ကို အသိအမှတ်ပြု အကျိုးဆောင်အဖြစ် အတည်ပြုပြီးပါပြီ
                {user.agencyName ? ` (${user.agencyName})` : ''}။
              </span>
            </div>
          )}

          {user.agentVerification === 'PENDING' && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
              <Clock className="size-5 shrink-0" />
              <span>သင့်အကျိုးဆောင် အတည်ပြုချက် တောင်းခံလွှာကို အက်ဒမင်မှ စိစစ်နေပါသည်။</span>
            </div>
          )}

          {user.agentVerification === 'REJECTED' && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
              <ShieldAlert className="size-5 shrink-0" />
              <span>ယခင် တောင်းခံလွှာကို ငြင်းပယ်ခံထားရပါသည်။ အသစ်ပြန်လည် တင်သွင်းနိုင်ပါသည်။</span>
            </div>
          )}

          {(user.agentVerification === 'NONE' || user.agentVerification === 'REJECTED') && (
            <Form {...verifyForm}>
              <form
                onSubmit={verifyForm.handleSubmit(onRequestVerification)}
                className="flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                <FormField
                  control={verifyForm.control}
                  name="agencyName"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>အကျိုးဆောင်လုပ်ငန်းအမည်</FormLabel>
                      <FormControl>
                        <Input placeholder="သင့်အိမ်ခြံမြေ အကျိုးဆောင်လုပ်ငန်းအမည် ထည့်ပါ" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={verifyForm.formState.isSubmitting}>
                  {verifyForm.formState.isSubmitting ? 'တင်သွင်းနေသည်...' : 'အတည်ပြုချက် တောင်းခံမည်'}
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
