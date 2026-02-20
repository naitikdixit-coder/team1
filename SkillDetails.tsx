import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MainLayout } from '@/components/layouts/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/AuthContext';
import { getSkillById, getRatingsByUser, getAverageRating } from '@/db/api';
import type { Skill } from '@/types/index';
import { Calendar, Star, MapPin, Clock, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function SkillDetails() {
  const { id } = useParams<{ id: string }>();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [skill, setSkill] = useState<Skill | null>(null);
  const [loading, setLoading] = useState(true);
  const [teacherRating, setTeacherRating] = useState<number>(0);
  const [ratingCount, setRatingCount] = useState<number>(0);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        const skillData = await getSkillById(id);
        if (!skillData) {
          toast.error('Skill not found');
          navigate('/search');
          return;
        }

        setSkill(skillData);

        if (skillData.user_id) {
          const [avgRating, ratings] = await Promise.all([
            getAverageRating(skillData.user_id),
            getRatingsByUser(skillData.user_id),
          ]);
          setTeacherRating(avgRating);
          setRatingCount(ratings.length);
        }
      } catch (error) {
        toast.error('Failed to load skill details');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, navigate]);

  const handleBookSession = () => {
    if (!user) {
      toast.error('Please sign in to book a session');
      navigate('/login');
      return;
    }

    if (skill?.user_id === profile?.id) {
      toast.error('You cannot book a session with yourself');
      return;
    }

    navigate(`/booking/${skill?.id}`);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="container py-8">
          <Skeleton className="h-8 w-64 mb-8 bg-muted" />
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Skeleton className="h-96 bg-muted" />
            </div>
            <div>
              <Skeleton className="h-64 bg-muted" />
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!skill) {
    return (
      <MainLayout>
        <div className="container py-8">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-lg font-medium mb-4">Skill not found</p>
              <Button asChild>
                <Link to="/search">Back to Search</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container py-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <CardTitle className="text-2xl mb-2">{skill.title}</CardTitle>
                    <Badge variant="secondary" className="mb-4">
                      {skill.category}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {skill.image && (
                  <div className="aspect-video w-full overflow-hidden rounded-lg">
                    <img
                      src={skill.image}
                      alt={skill.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground">
                    {skill.description || 'No description provided'}
                  </p>
                </div>

                <Separator />

                <div>
                  <h3 className="text-lg font-semibold mb-4">What You'll Learn</h3>
                  <ul className="space-y-2 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Hands-on practical experience</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>One-on-one personalized instruction</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Flexible scheduling options</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Teacher Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">About the Teacher</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={skill.user?.avatar || undefined} />
                    <AvatarFallback>
                      {skill.user?.username?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{skill.user?.username}</p>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="h-3 w-3 fill-primary text-primary" />
                      <span>
                        {teacherRating.toFixed(1)} ({ratingCount}{' '}
                        {ratingCount === 1 ? 'review' : 'reviews'})
                      </span>
                    </div>
                  </div>
                </div>

                {skill.user?.bio && (
                  <p className="text-sm text-muted-foreground">{skill.user.bio}</p>
                )}

                <Separator />

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Flexible duration</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>Online or On-Campus</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Booking Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Book a Session</CardTitle>
                <CardDescription>
                  Exchange your time credits for this skill
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-sm font-medium">Cost per hour</span>
                  <span className="text-lg font-bold">60 credits</span>
                </div>

                {user && profile?.id === skill.user_id ? (
                  <Button className="w-full" disabled>
                    This is your skill
                  </Button>
                ) : (
                  <Button className="w-full" onClick={handleBookSession}>
                    <Calendar className="mr-2 h-4 w-4" />
                    Book Session
                  </Button>
                )}

                {!user && (
                  <p className="text-xs text-center text-muted-foreground">
                    Sign in to book a session
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
