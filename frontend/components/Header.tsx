type HeaderProps = {
  title: string;
  description: string;
};

export default function Header({
  title,
  description,
}: HeaderProps) {
  return (
    <header className="page-header">
      <div>
        <p className="breadcrumb">HR Intelligence / Overview</p>
        <h1>{title}</h1>
        <p className="header-description">{description}</p>
      </div>

      <div className="header-tag">
        HR Analytics
      </div>
    </header>
  );
}