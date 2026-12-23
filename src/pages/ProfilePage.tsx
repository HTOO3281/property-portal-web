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
      toast.success('Profile updated.')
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
      toast.success('Agent verification request submitted.')
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (!user) return null

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile &amp; Contact Info</h1>
        <p className="text-sm text-muted-foreground">
          Buyers use your phone, Viber, and Messenger details to contact you on your listings.
        </p>
      </div>

      {/* Profile Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Contact Details</CardTitle>
          <CardDescription>Signed in as {user.email}</CardDescription>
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
                      <FormLabel>Name</FormLabel>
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
                      <FormLabel>Phone</FormLabel>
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
                      <FormLabel>Viber Phone (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="09123456789" {...field} />
                      </FormControl>
                      <FormDescription>Enables the &ldquo;Chat on Viber&rdquo; button.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={profileForm.control}
                  name="messengerUsername"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Messenger Username (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="username" {...field} />
                      </FormControl>
                      <FormDescription>Used for m.me/username links.</FormDescription>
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
                    <FormLabel>Agency Name (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Golden Land Real Estate" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={profileForm.formState.isSubmitting}>
                {profileForm.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Agent Verification */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Agent Verification</CardTitle>
            {user.agentVerification === 'APPROVED' && <VerifiedBadge />}
          </div>
          <CardDescription>
            Verified agents display a trusted badge on all their property listings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {user.agentVerification === 'APPROVED' && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              <BadgeCheck className="size-5 shrink-0" />
              <span>
                Your account is verified as an agent
                {user.agencyName ? ` (${user.agencyName})` : ''}.
              </span>
            </div>
          )}

          {user.agentVerification === 'PENDING' && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <Clock className="size-5 shrink-0" />
              <span>Your agent verification request is pending admin review.</span>
            </div>
          )}

          {user.agentVerification === 'REJECTED' && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <ShieldAlert className="size-5 shrink-0" />
              <span>Your previous verification request was rejected. You may submit a new one.</span>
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
                      <FormLabel>Agency Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your real estate agency name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={verifyForm.formState.isSubmitting}>
                  {verifyForm.formState.isSubmitting ? 'Submitting...' : 'Request Verification'}
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
