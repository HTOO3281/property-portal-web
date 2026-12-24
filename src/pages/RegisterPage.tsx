import { Link, useNavigate } from 'react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/context/auth'
import { getErrorMessage } from '@/lib/api-client'
import { registerSchema, type RegisterFormValues } from '@/lib/schemas'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '' },
  })

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await register(values)
      toast.success('အကောင့်ဖွင့်ခြင်း အောင်မြင်ပါသည်!')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <div className="mx-auto flex max-w-md px-4 py-12 sm:py-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl">အကောင့်အသစ် ဖွင့်ရန်</CardTitle>
          <CardDescription>ရန်ကုန်နှင့် မန္တလေးမြို့များတွင် အိမ်ခြံမြေ အရောင်း/အငှား ကြော်ငြာများ တင်နိုင်ပါသည်။</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>အမည်အပြည့်အစုံ</FormLabel>
                    <FormControl>
                      <Input placeholder="ကိုအောင်" autoComplete="name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>အီးမေးလ်</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="you@example.com" autoComplete="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ဖုန်းနံပါတ် (မြန်မာ)</FormLabel>
                    <FormControl>
                      <Input placeholder="09123456789" autoComplete="tel" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>စကားဝှက်</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="အနည်းဆုံး ၈ လုံး" autoComplete="new-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'အကောင့်ဖွင့်နေသည်...' : 'အကောင့်ဖွင့်မည်'}
              </Button>
            </form>
          </Form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            အကောင့် ရှိပြီးသားလား?{' '}
            <Link to="/login" className="font-medium text-primary hover:underline">
              အကောင့်ဝင်ရန်
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
