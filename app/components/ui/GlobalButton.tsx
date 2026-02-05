interface Props {
  title: string;
  onClick: () => void;
  isLoading?: boolean;
  showLoader?: boolean;
  classNames?: string;
}
const GlobalButton = ({ title, onClick, classNames, isLoading, showLoader }: Props) => {
  return (
    <button
      className={`flex items-center gap-2 ${classNames} bg-primary hover:bg-primary/50 px-3 py-1 cursor-pointer ${isLoading && "!opacity-80 !cursor-none"} rounded-md text-white shadow-sm`}
      onClick={onClick}
      disabled={isLoading}
    >
      {title || "Save"}
      {showLoader && isLoading ? (
        <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : (
        null
      )}
    </button>
  );
};

export default GlobalButton;
