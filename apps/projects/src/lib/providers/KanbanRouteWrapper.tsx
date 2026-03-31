import { Outlet } from 'react-router-dom';
import { KanbanSocketProvider } from '../sockets/kanban-socket.context';

const KanbanRouteWrapper = () => {

    return (
        <KanbanSocketProvider>
            <Outlet />
        </KanbanSocketProvider>
    );
};

export default KanbanRouteWrapper;