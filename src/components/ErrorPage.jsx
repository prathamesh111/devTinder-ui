import { Link } from "react-router";

const ErrorPage = ({ title, message }) => {
  return (
    <section className="flex flex-col items-center gap-4 px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-base-content/75">{message}</p>
      <Link to="/feed" className="btn btn-primary">
        Go to Feed
      </Link>
    </section>
  );
};

export default ErrorPage;
