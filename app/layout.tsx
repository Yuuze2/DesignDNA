import './style.css'
export const metadata = {
  title: 'DesignDNA · 个人审美库',
  description: '浏览、收藏和组合自己的前端设计参考',
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
