// Covers and artwork images, shown with credit where the source invites it (see covers.ts).
import { BookOpen } from 'lucide-react'
import { metImage, openLibraryCover, useCover } from './covers'

// Founder preview only (the repository lists load only there). Open Library and The Met invite showing their pictures with credit.
export function BookCover({ title, by }: { title: string; by?: string }) {
  const cover = useCover('ol:' + title + '|' + (by ?? ''), () => openLibraryCover(title, by))
  if (!cover) return <span className="read-cover" aria-hidden="true"><BookOpen size={22}/></span>
  return <a className="read-cover read-cover-img" href={cover.href} target="_blank" rel="noopener noreferrer" title={'Cover from ' + cover.credit}>
    <img src={cover.img} alt={'Cover of ' + title} loading="lazy" onError={e => { (e.currentTarget.parentElement as HTMLElement).hidden = true }}/>
    <small>{cover.credit}</small></a>
}
export function ArtImage({ href, work }: { href?: string; work: string }) {
  const image = useCover('met:' + (href ?? ''), () => metImage(href), Boolean(href))
  if (!image) return null
  return <a className="art-thumb" href={image.href} target="_blank" rel="noopener noreferrer">
    <img src={image.img} alt={work} loading="lazy" onError={e => { (e.currentTarget.parentElement as HTMLElement).hidden = true }}/>
    <small>{image.credit}</small></a>
}
