import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MainLayout } from '@/components/layouts/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { getSessionsByUser, updateSessionStatus, completeSession, createRating } from '@/db/api';
import type { Session } from '@/types/index';
import { Calendar, Clock, MapPin, CheckCircle, XCircle, Star, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function Sessions() {
  const { profile } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Rating dialog state
  const [ratingDialog, setRatingDialog] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!profile) return;

    const fetchSessions = async () => {
      try {
        const data = await getSessionsByUser(profile.id);
        setSessions(data);
      } catch (error) {
        toast.error('Failed to load sessions');
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, [profile]);

  const handleConfirm = async (sessionId: string) => {
    setActionLoading(sessionId);
    const result = await updateSessionStatus(sessionId, 'confirmed');
    if (result) {
      toast.success('Session confirmed');
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, status: 'confirmed' } : s))
      );
    } else {
      toast.error('Failed to confirm session');
    }
    setActionLoading(null);
  };

  const handleCancel = async (sessionId: string) => {
    setActionLoading(sessionId);
    const result = await updateSessionStatus(sessionId, 'cancelled');
    if (result) {
      toast.success('Session cancelled');
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, status: 'cancelled' } : s))
      );
    } else {
      toast.error('Failed to cancel session');
    }
    setActionLoading(null);
  };

  const handleComplete = async (sessionId: string) => {
    setActionLoading(sessionId);
    const result = await completeSession(sessionId);
    if (result) {
      toast.success('Session completed! Credits transferred.');
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, status: 'completed' } : s))
      );
    } else {
      toast.error('Failed to complete session');
    }
    setActionLoading(null);
  };

  const handleSubmitRating = async () => {
    if (!selectedSession || !profile) return;

    const ratedId =
      selectedSession.teacher_id === profile.id
        ? selectedSession.learner_id
        : selectedSession.teacher_id;

    const result = await createRating({
      session_id: selectedSession.id,
      rated_id: ratedId,
      rating,
      feedback,
    });

    if (result) {
      toast.success('Rating submitted successfully');
      setRatingDialog(false);
      setSelectedSession(null);
      setRating(5);
      setFeedback('');
    } else {
      toast.error('Failed to submit rating');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'confirmed':
        return <Badge className="bg-primary">Confirmed</Badge>;
      case 'completed':
        return <Badge className="bg-accent">Completed</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const renderSessionCard = (session: Session, isTeacher: boolean) => (
    <Card key={session.id}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2">{session.skill?.title}</CardTitle>
            <div className="flex items-center gap-2 mb-2">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src={
                    isTeacher
                      ? session.learner?.avatar || undefined
                      : session.teacher?.avatar || undefined
                  }
                />
                <AvatarFallback>
                  {isTeacher
                    ? session.learner?.username?.charAt(0).toUpperCase()
                    : session.teacher?.username?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="text-sm">
                <p className="font-medium">
                  {isTeacher ? session.learner?.username : session.teacher?.username}
                </p>
                <p className="text-muted-foreground">
                  {isTeacher ? 'Learner' : 'Teacher'}
                </p>
              </div>
            </div>
          </div>
          {getStatusBadge(session.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{format(new Date(session.start_time), 'PPP')}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>
              {format(new Date(session.start_time), 'p')} - {format(new Date(session.end_time), 'p')}{' '}
              ({session.duration} min)
            </span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>
              {session.location_type === 'online' ? 'Online' : 'On Campus'}
              {session.location_details && ` - ${session.location_details}`}
            </span>
          </div>
        </div>

        {session.status === 'pending' && isTeacher && (
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => handleConfirm(session.id)}
              disabled={actionLoading === session.id}
            >
              {actionLoading === session.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Confirm
                </>
              )}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleCancel(session.id)}
              disabled={actionLoading === session.id}
            >
              <XCircle className="mr-2 h-4 w-4" />
              Decline
            </Button>
          </div>
        )}

        {session.status === 'confirmed' &&
          isTeacher &&
          new Date(session.end_time) < new Date() && (
            <Button
              size="sm"
              onClick={() => handleComplete(session.id)}
              disabled={actionLoading === session.id}
            >
              {actionLoading === session.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Mark as Completed'
              )}
            </Button>
          )}

        {session.status === 'completed' && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSelectedSession(session);
              setRatingDialog(true);
            }}
          >
            <Star className="mr-2 h-4 w-4" />
            Rate Session
          </Button>
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <MainLayout>
        <div className="container py-8">
          <Skeleton className="h-8 w-64 mb-8 bg-muted" />
          <div className="grid gap-6 md:grid-cols-2">
            <Skeleton className="h-64 bg-muted" />
            <Skeleton className="h-64 bg-muted" />
          </div>
        </div>
      </MainLayout>
    );
  }

  const teachingSessions = sessions.filter((s) => s.teacher_id === profile?.id);
  const learningSessions = sessions.filter((s) => s.learner_id === profile?.id);

  return (
    <MainLayout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Sessions</h1>
          <p className="text-muted-foreground">Manage your teaching and learning sessions</p>
        </div>

        <Tabs defaultValue="teaching" className="space-y-6">
          <TabsList>
            <TabsTrigger value="teaching">
              Teaching ({teachingSessions.length})
            </TabsTrigger>
            <TabsTrigger value="learning">
              Learning ({learningSessions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="teaching" className="space-y-4">
            {teachingSessions.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No teaching sessions yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {teachingSessions.map((session) => renderSessionCard(session, true))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="learning" className="space-y-4">
            {learningSessions.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">No learning sessions yet</p>
                  <Button asChild>
                    <Link to="/search">Browse Skills</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {learningSessions.map((session) => renderSessionCard(session, false))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Rating Dialog */}
        <Dialog open={ratingDialog} onOpenChange={setRatingDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rate This Session</DialogTitle>
              <DialogDescription>
                Share your experience with{' '}
                {selectedSession?.teacher_id === profile?.id
                  ? selectedSession?.learner?.username
                  : selectedSession?.teacher?.username}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Rating</Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-8 w-8 ${
                          value <= rating
                            ? 'fill-primary text-primary'
                            : 'text-muted-foreground'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feedback">Feedback (Optional)</Label>
                <Textarea
                  id="feedback"
                  placeholder="Share your thoughts about this session..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setRatingDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmitRating}>Submit Rating</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
