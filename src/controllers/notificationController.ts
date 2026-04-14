import { Request, Response } from "express";
import { validationResult } from 'express-validator/'
import { Server } from "socket.io";
import { Notification } from "../models/notification";

// will used to address on notification model actions

const toGroup = (req: Request, res: Response, io: Server) => {
    if(!req.session.logged_in)
        return res.status(401).send("UnAuthorized")

    var room = "SystemTo" + req.session.user.userName
    io.socketsJoin(room)

    res.send(`Joined room ${room}`)
}

const notificationSeen = async (req: Request<{}, {}, {}, {id: number}>, res: Response) => {
    if(!req.session.logged_in)
        return res.status(401).send("UnAuthorized")

    var errors = validationResult(req)

    if(!errors.isEmpty())
        return res.status(400).send(errors.formatWith(err => `${err.msg}`).array())

    var notification = await Notification.findOne({where: {id: req.query.id}})

    if(!notification)
        return res.status(404).send("Notification not found!")

    if(!notification.dataValues.seen)
    {
        try {
            Notification.update(
                {
                    seen: true
                }, { where: { id: notification.dataValues.id } }
            )
        } catch (error) {
            console.log(error)
            return res.status(400).send('Some error happend')
        }

        return res.send('Seen')
    }

    res.send('Already Seen')
}

export {
    toGroup,
    notificationSeen
}