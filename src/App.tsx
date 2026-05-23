import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import './App.css'

type Profile = {
  username: string
  email: string
  bio: string
  notifications: boolean
}

type ApiError = {
  field?: keyof Profile
  message: string
}

const profileQueryKey = ['userProfile']

async function fetchProfile(): Promise<Profile> {
  const response = await fetch('http://localhost:3001/profile')

  if (!response.ok) {
    throw new Error('Failed to load profile.')
  }

  return response.json()
}

async function updateProfile(profile: Profile): Promise<Profile> {
  if (profile.email === 'conflict@example.com') {
    throw {
      field: 'email',
      message: 'This email is already in use on the server.',
    } satisfies ApiError
  }

  const response = await fetch('http://localhost:3001/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(profile),
  })

  if (!response.ok) {
    throw {
      message: 'Profile update failed.',
    } satisfies ApiError
  }

  return response.json()
}

function App() {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<{
    message: string
    type: 'info' | 'success' | 'error'
  } | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<Profile>({
    defaultValues: {
      username: '',
      email: '',
      bio: '',
      notifications: false,
    },
  })

  const {
    data: profile,
    isLoading,
    isError,
  } = useQuery({
    queryKey: profileQueryKey,
    queryFn: fetchProfile,
  })

  useEffect(() => {
    if (!profile) {
      return
    }

    reset(profile)
  }, [profile, reset])

  const updateMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: profileQueryKey })
      reset(data)
      setStatus({
        message: 'Profile saved successfully.',
        type: 'success',
      })
    },
    onError: (error: ApiError) => {
      if (error.field === 'email') {
        setError('email', {
          type: 'server',
          message: error.message,
        })
      }

      setStatus({
        message: error.message || 'Unable to save profile.',
        type: 'error',
      })
    },
  })

  const onSubmit = (data: Profile) => {
    setStatus({
      message: 'Saving profile...',
      type: 'info',
    })
    updateMutation.mutate(data)
  }

  const onInvalidSubmit = () => {
    setStatus({
      message: 'Please fix the validation errors before saving.',
      type: 'error',
    })
  }

  if (isLoading) {
    return (
      <main className="app-shell">
        <section className="card loading-card">
          <p className="eyebrow">Profile Query Form</p>
          <h1>User Profile</h1>
          <p className="support-copy">Loading profile data...</p>
        </section>
      </main>
    )
  }

  if (isError || !profile) {
    return (
      <main className="app-shell">
        <section className="card loading-card">
          <p className="eyebrow">Profile Query Form</p>
          <h1>User Profile</h1>
          <p className="support-copy">
            Unable to load profile data from `http://localhost:3001/profile`.
          </p>
        </section>
      </main>
    )
  }

  const derivedStatus = status ?? {
    message: isDirty
      ? 'Unsaved changes in progress.'
      : 'Profile loaded from the JSON Server.',
    type: 'info' as const,
  }

  return (
    <main className="app-shell">
      <section className="card">
        <p className="eyebrow">Profile Query Form</p>
        <h1>User Profile</h1>
        <p className="intro">
          Load profile data from a local API, update the form, and save changes
          without leaving the page.
        </p>

        <div className={`status-banner ${derivedStatus.type}`} role="status">
          {derivedStatus.message}
        </div>

        <form
          className="profile-form"
          onSubmit={handleSubmit(onSubmit, onInvalidSubmit)}
          noValidate
        >
          <label className="field">
            <span>Username</span>
            <input
              type="text"
              placeholder="Enter username"
              {...register('username', {
                required: 'Username is required.',
                onChange: () => setStatus(null),
              })}
            />
            {errors.username && <small className="error-text">{errors.username.message}</small>}
          </label>

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              placeholder="Enter email"
              {...register('email', {
                required: 'Email is required.',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address.',
                },
                onChange: () => setStatus(null),
              })}
            />
            {errors.email && <small className="error-text">{errors.email.message}</small>}
          </label>

          <label className="field">
            <span>Bio</span>
            <textarea
              rows={4}
              placeholder="Write a short bio"
              {...register('bio', { onChange: () => setStatus(null) })}
            />
          </label>

          <label className="checkbox-field">
            <input
              type="checkbox"
              {...register('notifications', { onChange: () => setStatus(null) })}
            />
            <span>Enable notifications</span>
          </label>

          <div className="button-row">
            <button type="submit" disabled={!isDirty || updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving...' : 'Save'}
            </button>
            <span className="button-note">
              {!isDirty ? 'Make a change to enable Save.' : 'Changes are ready to save.'}
            </span>
          </div>
        </form>
      </section>
    </main>
  )
}

export default App
