import {
    House,
    LayoutDashboard,
    Wallet,
    ArrowLeftRight,
    ClipboardList,
    ShoppingBasket,
    Users,
    LogOut,
    Plus
} from 'lucide-react';

const navigation = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Expenses', icon: Wallet },
    { name: 'Settlements', icon: ArrowLeftRight },
    { name: 'Chores', icon: ClipboardList },
    { name: 'Groceries', icon: ShoppingBasket },
    { name: 'Members', icon: Users }
];

function Sidebar({
    user,
    household,
    households,
    activePage,
    onNavigate,
    onSelectHousehold,
    onAddHousehold,
    onLogout
}) {
    const initials = user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0])
        .join('')
        .toUpperCase();

    return (
        <aside className="sidebar">

            <div className="brand-logo">
                <House size={27} />
                <span>RoomSync</span>
            </div>

            <div className="household-selector">

                <label>YOUR HOUSEHOLD</label>

                <select
                    aria-label="Select household"
                    value={household._id}
                    onChange={e =>
                        onSelectHousehold(e.target.value)
                    }
                >
                    {households.map(item => (
                        <option
                            key={item._id}
                            value={item._id}
                        >
                            {item.name}
                        </option>
                    ))}
                </select>

                <button
                    className="add-household-button"
                    onClick={onAddHousehold}
                >
                    <Plus size={16} />
                    Add household
                </button>

            </div>

            <nav className="sidebar-nav">

                {navigation.map(item => {
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.name}
                            className={
                                `nav-item ${
                                    activePage === item.name
                                        ? 'active'
                                        : ''
                                }`
                            }
                            onClick={() =>
                                onNavigate(item.name)
                            }
                        >
                            <Icon size={20} />
                            <span>{item.name}</span>
                        </button>
                    );
                })}

            </nav>

            <div className="sidebar-footer">

                <div className="sidebar-profile">

                    <div className="avatar">
                        {initials}
                    </div>

                    <div className="profile-details">
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                    </div>

                </div>

                <button
                    className="logout-button"
                    onClick={onLogout}
                >
                    <LogOut size={18} />
                    Logout
                </button>

            </div>

        </aside>
    );
}

export default Sidebar;