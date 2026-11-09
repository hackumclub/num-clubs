# Supabase sign-up тохиргоо

## Ажиллах урсгал

- `/sign-up` нь нэр, оюутны код, имэйл, нууц үг, давтан нууц үгийг сервер дээр шалгана.
- Зөвхөн student бүртгэл зөвшөөрнө. Клубийн эрхийг дараа нь админ онооно.
- Нэр болон оюутны код `auth.users.raw_user_meta_data` дотор `full_name`, `student_code` түлхүүрээр хадгалагдана. `profiles` хүснэгт рүү автоматаар хуулдаг trigger энэ өөрчлөлтөд нэмээгүй.
- Metadata нь эрхийн эх сурвалж биш. `user_roles`-д мөргүй баталгаажсан хэрэглэгч student үндсэн эрхтэй; хадгалсан role нь тэр утгыг орлоно. Query алдаа болон хүчингүй role нь эрх олгохгүй.
- Оюутны код нь хэрэглэгчийн оруулсан мэдээлэл; сургуулийн бүртгэлтэй тулгасан эсвэл давхардалгүй баталгаажсан код гэж үзэхгүй.
- Confirm email асаалттай үед бүртгэлээс session буцаахгүй, захиа шалгах мэдэгдэл гарна.
- Confirm email унтраалттай үед session, database access-ийг store-д хадгалаад `/profile` руу орно.

## Dashboard дээр нэг удаа тохируулах

1. Authentication → Providers → Email: email signup нээлттэй байна.
2. Authentication → URL Configuration:
   - Site URL: хөгжүүлэлтэд `http://localhost:3000`, production-д HTTPS домэйн.
   - Redirect URLs: `http://localhost:3000/auth/confirm` болон production домэйны `/auth/confirm`.
3. Production environment-д `NEXT_PUBLIC_SITE_URL=https://your-domain.example` нэмнэ. Local хөгжүүлэлтэд энэ хувьсагч байхгүй бол localhost хүсэлтийн origin ашиглана.
4. Email → Confirm sign up template-д өөр browser/device дээр ч ажиллах холбоосыг ашиглахыг зөвлөж байна:

```html
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email">Имэйл баталгаажуулах</a>
```

App-ийн signUp action `emailRedirectTo`-г `/auth/confirm` гэж тохируулдаг. Route мөн default confirmation template-ийн PKCE `?code=...` хэлбэрийг дэмжинэ; тэр хувилбарт бүртгүүлсэн browser-ийн verifier cookie шаардлагатай.

5. Бодит хэрэглэгчдэд захиа илгээхдээ Custom SMTP болон Supabase-ийн email rate limit тохиргоогоо шалгана. Built-in mailer-ийн хязгаарлалтыг апп өөрөө тойрохгүй.

## Шалгах

```bash
node --test tests/auth-signup.test.cjs
npx tsc --noEmit --incremental false
```

- Нууц үг зөрөхөд Supabase хүсэлт явуулахгүй.
- Role-г browser-оос club_admin/super_admin болгож өөрчилсөн ч public signup зөвшөөрөхгүй.
- Confirm email ON: захиа ирэх, холбоос нээх, profile харах.
- Confirm email OFF: шууд profile руу орно.
- Давхар email: Supabase-ийн хамгаалсан хариуг дагаж, шинэ account үүссэн гэж батлахгүй.
- Хугацаа дууссан холбоос: `/sign-in?confirmation=error` дээр тайлбар харуулна. Автомат resend энэ өөрчлөлтөд ороогүй.
- Sign in хуучин хэрэглэгчид болон role/permission-тэй хэрэглэгчдэд хэвээр ажиллана.

`club_members` болон клубийн RLS-ийг өөрчлөхгүй. Privileged membership байхгүй шинэ хэрэглэгчид клуб засах эрх үүсэхгүй.
