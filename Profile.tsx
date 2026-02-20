import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MainLayout } from '@/components/layouts/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { getProfile, getSkillsByUser, getRatingsByUser, getAverageRating } from '@/db/api';
import type { Profile, Skill, Rating } from '@/types/index';
import { Star, Award, BookOpen, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        const [profileData, skillsData, ratingsData, avgRating] = await Promise.all([
          getProfile(id),
          getSkillsByUser(id),
          getRatingsByUser(id),
          getAverageRating(id),
        ]);

        if (!profileData) {
          toast.error('Profile not found');
          return;
        }

        setProfile(profileData);
        setSkills(skillsData);
        setRatings(ratingsData);
        setAverageRating(avgRating);
      } catch (error) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <MainLayout>
        <div className="container py-8">
          <Skeleton className="h-32 mb-8 bg-muted" />
          <div className="grid gap-8 lg:grid-cols-3">
            <Skeleton className="h-96 bg-muted" />
            <div className="lg:col-span-2">
              <Skeleton className="h-96 bg-muted" />
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!profile) {
    return (
      <MainLayout>
        <div className="container py-8">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-lg font-medium mb-4">Profile not found</p>
              <Button asChild>
                <Link to="/search">Back to Search</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  const teachSkills = skills.filter((s) => s.type === 'teach');
  const learnSkills = skills.filter((s) => s.type === 'learn');

  return (
    <MainLayout>
      <div className="container py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <Avatar className="h-24 w-24">
                <AvatarImage src={profile.avatar || undefined} />
                <AvatarFallback className="text-2xl">
                  {profile.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">{profile.username}</h1>
                    <p className="text-muted-foreground">{profile.email}</p>
                  </div>
                  {profile.role === 'admin' && (
                    <Badge className="bg-primary">Admin</Badge>
                  )}
                </div>

                {profile.bio && (
                  <p className="text-muted-foreground mt-4">{profile.bio}</p>
                )}

                <div className="flex flex-wrap gap-6 mt-6">
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">
                        {averageRating.toFixed(1)} Rating
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {ratings.length} {ratings.length === 1 ? 'review' : 'reviews'}
                      </p>
                    </div>
                  </div>

                  <Separator orientation="vertical" className="h-12" />

                  <div className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-secondary" />
                    <div>
                      <p className="text-sm font-medium">{teachSkills.length} Skills</p>
                      <p className="text-xs text-muted-foreground">Teaching</p>
                    </div>
                  </div>

                  <Separator orientation="vertical" className="h-12" />

                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-accent" />
                    <div>
                      <p className="text-sm font-medium">{profile.time_credits} Credits</p>
                      <p className="text-xs text-muted-foreground">Available</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skills and Reviews */}
        <Tabs defaultValue="teaching" className="space-y-6">
          <TabsList>
            <TabsTrigger value="teaching">
              Teaching ({teachSkills.length})
            </TabsTrigger>
            <TabsTrigger value="learning">
              Learning ({learnSkills.length})
            </TabsTrigger>
            <TabsTrigger value="reviews">
              Reviews ({ratings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="teaching">
            {teachSkills.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No teaching skills listed</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {teachSkills.map((skill) => (
                  <Card key={skill.id}>
                    <CardHeader>
                      <CardTitle className="text-lg">{skill.title}</CardTitle>
                      <CardDescription>
                        <Badge variant="secondary">{skill.category}</Badge>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {skill.description}
                      </p>
                      <Button variant="outline" size="sm" asChild className="w-full">
                        <Link to={`/skills/${skill.id}`}>View Details</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="learning">
            {learnSkills.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No learning goals listed</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {learnSkills.map((skill) => (
                  <Card key={skill.id}>
                    <CardHeader>
                      <CardTitle className="text-lg">{skill.title}</CardTitle>
                      <CardDescription>
                        <Badge variant="secondary">{skill.category}</Badge>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {skill.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="reviews">
            {ratings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Star className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No reviews yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {ratings.map((rating) => (
                  <Card key={rating.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={rating.rater?.avatar || undefined} />
                            <AvatarFallback>
                              {rating.rater?.username?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{rating.rater?.username}</p>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < rating.rating
                                      ? 'fill-primary text-primary'
                                      : 'text-muted-foreground'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(rating.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {rating.feedback && (
                        <p className="text-muted-foreground">{rating.feedback}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
