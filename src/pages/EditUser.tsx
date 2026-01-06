import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserRole } from '@/types/auth';
import { ArrowLeft, Save, User, Mail, Shield, Users as UsersIcon, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usersService } from '@/services/users';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const EditUser = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '', // Email is typically read-only in edit mode unless we have admin API for it
        role: 'employee' as UserRole,
    });

    useEffect(() => {
        if (id) {
            loadUser(id);
        }
    }, [id]);

    const loadUser = async (userId: string) => {
        try {
            const user = await usersService.getUserById(userId);
            if (user) {
                setFormData({
                    name: user.name,
                    email: user.email,
                    role: user.role,
                });
            } else {
                toast({
                    title: "User not found",
                    description: "The requested user could not be found.",
                    variant: "destructive",
                });
                navigate('/users');
            }
        } catch (error) {
            toast({
                title: "Error loading user",
                description: "Failed to fetch user details.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;

        setSaving(true);
        try {
            // Update profile
            await usersService.updateProfile(id, {
                name: formData.name,
            });

            // Update role
            await usersService.updateUserRole(id, formData.role);

            toast({
                title: "User updated",
                description: "User details have been successfully updated.",
            });
            navigate('/users');
        } catch (error: any) {
            toast({
                title: "Update failed",
                description: error.message || "Failed to update user.",
                variant: "destructive",
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => navigate('/users')}>
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Edit User</h1>
                        <p className="text-muted-foreground">Modify user details and permissions</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <Card className="bg-gradient-card shadow-card border-0 max-w-2xl">
                    <CardHeader>
                        <CardTitle>User Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                value={formData.email}
                                disabled
                                className="bg-muted text-muted-foreground"
                            />
                            <p className="text-xs text-muted-foreground mt-1">Email cannot be changed.</p>
                        </div>

                        <div>
                            <Label>User Role</Label>
                            <Select value={formData.role} onValueChange={(value: UserRole) => setFormData({ ...formData, role: value })}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="employee">
                                        <div className="flex items-center gap-2">
                                            <User className="w-4 h-4" />
                                            Employee
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="manager">
                                        <div className="flex items-center gap-2">
                                            <UsersIcon className="w-4 h-4" />
                                            Manager
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="admin">
                                        <div className="flex items-center gap-2">
                                            <Shield className="w-4 h-4" />
                                            Administrator
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="pt-4 flex justify-end">
                            <Button type="submit" disabled={saving} className="bg-gradient-primary">
                                {saving ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4 mr-2" />
                                        Save Changes
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </form>
        </div>
    );
};

export default EditUser;
